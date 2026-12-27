#pragma once
#include <juce_audio_utils/juce_audio_utils.h>
#include <juce_dsp/juce_dsp.h>
struct Meter { float in, out, gr; };
class Processor : public juce::AudioProcessor, private juce::AsyncUpdater {
public:
    Processor();
    ~Processor() override { cancelPendingUpdate(); }
    void prepareToPlay(double, int) override;
    void releaseResources() override {}
    bool isBusesLayoutSupported(const BusesLayout& l) const override { return l.getMainInputChannelSet() == l.getMainOutputChannelSet() && l.getMainOutputChannels() <= 2; }
    void processBlock(juce::AudioBuffer<float>&, juce::MidiBuffer&) override;
    juce::AudioProcessorEditor* createEditor() override;
    bool hasEditor() const override { return true; }
    const juce::String getName() const override { return "METREAL CLIP"; }
    bool acceptsMidi() const override { return false; }
    bool producesMidi() const override { return false; }
    double getTailLengthSeconds() const override { return 0; }
    int getNumPrograms() override { return 1; }
    int getCurrentProgram() override { return 0; }
    void setCurrentProgram(int) override {}
    const juce::String getProgramName(int) override { return {}; }
    void changeProgramName(int, const juce::String&) override {}
    void getStateInformation(juce::MemoryBlock&) override;
    void setStateInformation(const void*, int) override;
    bool pop(Meter&);
    juce::AudioProcessorValueTreeState state;
    std::atomic<bool> over { false };
private:
    void handleAsyncUpdate() override { setLatencySamples(latency.load()); }
    float get(const char* id) const { return state.getRawParameterValue(id)->load(); }
    std::array<std::unique_ptr<juce::dsp::Oversampling<float>>, 4> os;
    juce::dsp::DelayLine<float, juce::dsp::DelayLineInterpolationTypes::None> dry { 8192 };
    juce::AudioBuffer<float> dryBuf;
    juce::AbstractFifo fifo { 512 };
    std::array<Meter, 512> ring {};
    std::atomic<int> latency { 0 };
    float ip = 1e-9f, op = 1e-9f, ag = 1, dcX[2] {}, dcY[2] {};
    int last = -1;
};
