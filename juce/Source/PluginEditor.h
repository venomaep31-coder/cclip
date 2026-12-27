#pragma once
#include "PluginProcessor.h"
class Editor : public juce::AudioProcessorEditor, private juce::Timer {
public:
    explicit Editor(Processor& p) : AudioProcessorEditor(p), proc(p), params(p) {
        addAndMakeVisible(params); addAndMakeVisible(meters);
        meters.onClick = [this] { proc.over = false; };
        setSize(520, 520); startTimerHz(60);
    }
    void resized() override { auto r = getLocalBounds(); meters.setBounds(r.removeFromTop(40)); params.setBounds(r); }
private:
    void timerCallback() override;
    Processor& proc;
    juce::GenericAudioProcessorEditor params;
    juce::TextButton meters;
    float in = 0, out = 0, gr = 0;
};
