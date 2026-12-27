#include "PluginEditor.h"
void Editor::timerCallback() {
    in *= 0.95f; out *= 0.95f; gr *= 0.92f;
    for (Meter m; proc.pop(m);) { in = juce::jmax(in, m.in); out = juce::jmax(out, m.out); gr = juce::jmax(gr, m.gr); }
    auto db = [](float v) { return juce::String(juce::Decibels::gainToDecibels(v), 1); };
    meters.setButtonText("IN " + db(in) + "   OUT " + db(out) + "   GR " + juce::String(gr, 1) + (proc.over ? "   OVER (click to reset)" : ""));
}
