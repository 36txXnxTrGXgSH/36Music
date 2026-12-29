# Traducteur de shaders

Les grandes animations partagent leurs dessins avec 36MusicPC, écrits en WGSL. Ce petit programme en Rust
les traduit en GLSL ES 3.00 avec [naga](https://github.com/gfx-rs/wgpu/tree/trunk/naga) :

```
cargo run --release -- <dossier shaders de 36MusicPC> <app/src/main/assets/visuels>
```

Les fichiers de `assets/visuels` sont donc **produits**, jamais retouchés à la main : corriger le shader
d'origine, ou la traduction. Compiler l'application ne demande pas Rust, les traductions sont versionnées.

⚠️ OpenGL ES 3.0 n'a ni calcul ni mémoire partagée. Les quatre mondes 3D rangent leur mémoire dans une image,
que `sans_calcul` met en place par remplacement de texte. Si 36MusicPC change ces lignes, la traduction
s'arrête en disant laquelle manque, plutôt que de produire un shader faux.
