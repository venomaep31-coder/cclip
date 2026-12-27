# METREAL CLIP
Soft clipper + saturator (VST3 / AU).

## GitHub ile derleme
1. github.com üzerinde boş bir depo açın: `metreal-clip`
2. Bu klasörde:

       git init
       git add .
       git commit -m "METREAL CLIP"
       git branch -M main
       git remote add origin https://github.com/KULLANICI_ADINIZ/metreal-clip.git
       git push -u origin main

3. Depoda **Actions** sekmesi → "Build VST3 and AU" → bitince en alttaki **Artifacts** bölümünden indirin.

## Kurulum
- Windows: `METREAL CLIP.vst3` klasörünü `C:\Program Files\Common Files\VST3` içine kopyalayın.
- macOS: VST3 → `/Library/Audio/Plug-Ins/VST3`, AU → `/Library/Audio/Plug-Ins/Components`.
  İmzasız olduğu için gerekirse: `xattr -cr "/Library/Audio/Plug-Ins/VST3/METREAL CLIP.vst3"`

## Tarayıcıda deneme
`metreal-clip-preview.html` dosyasını açıp Play'e basın.
