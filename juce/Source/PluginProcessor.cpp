#include "PluginProcessor.h"
#include "PluginEditor.h"
static juce::AudioProcessorValueTreeState::ParameterLayout layout() {
    juce::AudioProcessorValueTreeState::ParameterLayout l;
    auto f = [&](const char* id, const char* n, float a, float b, float d) { l.add(std::make_unique<juce::AudioParameterFloat>(juce::ParameterID { id, 1 }, n, juce::NormalisableRange<float>(a, b, 0.1f), d)); };
    f("gain","Gain In",-24,24,4.5f); f("thr","Threshold",-24,0,-3.4f); f("soft","Soften",0,100,42); f("ceil","Ceiling",-12,0,-0.2f); f("out","Output",-24,24,0); f("sat","Saturation",0,100,35);
    l.add(std::make_unique<juce::AudioParameterChoice>(juce::ParameterID{"mode",1}, "Color", juce::StringArray{"Classic","Modern","Tube"}, 1));
    l.add(std::make_unique<juce::AudioParameterChoice>(juce::ParameterID{"os",1}, "Oversampling", juce::StringArray{"2x","4x","8x","16x"}, 1));
    for (auto* id : { "link", "auto", "bypass", "delta" }) l.add(std::make_unique<juce::AudioParameterBool>(juce::ParameterID{id,1}, id, juce::String(id) == "link"));
    return l;
}
Processor::Processor() : AudioProcessor(BusesProperties().withInput("In", juce::AudioChannelSet::stereo()).withOutput("Out", juce::AudioChannelSet::stereo())), state(*this, nullptr, "P", layout()) {}
void Processor::prepareToPlay(double sr, int block) {
    const auto ch = (size_t) getTotalNumOutputChannels();
    for (size_t i = 0; i < 4; ++i) {
        os[i] = std::make_unique<juce::dsp::Oversampling<float>>(ch, i + 1, juce::dsp::Oversampling<float>::filterHalfBandFIREquiripple, true, true);
        os[i]->initProcessing((size_t) block);
    }
    dry.prepare({ sr, (juce::uint32) block, (juce::uint32) ch });
    dryBuf.setSize((int) ch, block);
    last = (int) get("os");
    latency = juce::roundToInt(os[(size_t) last]->getLatencyInSamples());
    setLatencySamples(latency);
}
static float colour(float x, float s, int mode) {
    if (s <= 0) return x;
    if (mode == 0) { const float d = 1 + 2 * s, b = 0.2f, t = std::tanh(d * b); return x + s * ((std::tanh(d * (x + b)) - t) / (d * (1 - t * t)) - x); }
    if (mode == 1) return x + s * (std::tanh(1.5f * x) / 1.5f - x);
    const float c = juce::jlimit(-2.0f, 2.0f, x); return x + 0.2f * s * c * c;
}
void Processor::processBlock(juce::AudioBuffer<float>& buf, juce::MidiBuffer&) {
    juce::ScopedNoDenormals noDenormals;
    const int n = buf.getNumSamples(), nc = buf.getNumChannels(), idx = (int) get("os"), mode = (int) get("mode");
    auto& o = *os[(size_t) idx];
    if (idx != last) { o.reset(); last = idx; latency = juce::roundToInt(o.getLatencyInSamples()); triggerAsyncUpdate(); }
    auto db = [](float v) { return juce::Decibels::decibelsToGain(v); };
    const float g = db(get("gain")), t = db(get("thr")), k = t * (1 - 0.005f * get("soft")), s = get("sat") / 100, trim = db(get("out"));
    const float c = db(juce::jmin(0.0f, get("link") > 0.5f ? get("ceil") + get("thr") + 3.4f : get("ceil")));
    const bool delta = get("delta") > 0.5f, bypass = get("bypass") > 0.5f, autoGain = get("auto") > 0.5f;
    Meter m { buf.getMagnitude(0, n), 0, 0 };
    dry.setDelay((float) latency.load());
    for (int ch = 0; ch < nc; ++ch) for (int i = 0; i < n; ++i) { dry.pushSample(ch, buf.getSample(ch, i)); dryBuf.setSample(ch, i, dry.popSample(ch)); }
    buf.applyGain(g);
    juce::dsp::AudioBlock<float> block(buf);
    auto up = o.processSamplesUp(block);
    for (size_t ch = 0; ch < up.getNumChannels(); ++ch) {
        auto* d = up.getChannelPointer(ch);
        for (size_t i = 0; i < up.getNumSamples(); ++i) {
            const float x = colour(d[i], s, mode), a = std::abs(x);
            float y = a;
            if (a > k) y = t - k < 1e-6f ? juce::jmin(a, t) : k + (t - k) * std::tanh((a - k) / (t - k));
            if (a > t) over = true;
            if (a > k) m.gr = juce::jmax(m.gr, juce::Decibels::gainToDecibels(a / y));
            y = std::copysign(y, x);
            d[i] = delta ? x - y : y;
        }
    }
    o.processSamplesDown(block);
    for (int i = 0; i < n; ++i) {
        const float target = autoGain ? juce::jlimit(1.0f / 16, 16.0f, std::sqrt(ip / op)) : 1.0f;
        ag += (target - ag) * 0.0005f;
        for (int ch = 0; ch < nc; ++ch) {
            float w = buf.getSample(ch, i);
            const float blocked = w - dcX[ch] + 0.9995f * dcY[ch];
            dcX[ch] = w; dcY[ch] = blocked;
            if (mode != 1) w = blocked;
            const float d = dryBuf.getSample(ch, i);
            ip += (d * d - ip) * 2e-5f; op += (w * w - op) * 2e-5f;
            buf.setSample(ch, i, bypass ? d : juce::jlimit(-c, c, w * (delta ? 1.0f : ag)) * trim);
        }
    }
    m.out = buf.getMagnitude(0, n);
    const auto scope = fifo.write(1);
    if (scope.blockSize1 > 0) ring[(size_t) scope.startIndex1] = m;
}
bool Processor::pop(Meter& m) {
    if (fifo.getNumReady() == 0) return false;
    const auto r = fifo.read(1);
    m = ring[(size_t) r.startIndex1];
    return true;
}
void Processor::getStateInformation(juce::MemoryBlock& d) { if (auto x = state.copyState().createXml()) copyXmlToBinary(*x, d); }
void Processor::setStateInformation(const void* d, int size) { if (auto x = getXmlFromBinary(d, size)) state.replaceState(juce::ValueTree::fromXml(*x)); }
juce::AudioProcessorEditor* Processor::createEditor() { return new Editor(*this); }
juce::AudioProcessor* JUCE_CALLTYPE createPluginFilter() { return new Processor(); }
