//! Traduit les shaders WGSL de 36MusicPC en GLSL ES 3.00.
//!
//! `cargo run -- <dossier shaders de 36MusicPC> <dossier assets/visuels de 36Music>`
//!
//! ⚠️ Tout doit tenir dans OpenGL ES 3.0 : ni calcul ni mémoire partagée. Les quatre mondes 3D, qui
//! s'en servent sur PC, reçoivent ici une mémoire rangée dans une image (voir `sans_calcul`).

use naga::back::glsl;
use naga::valid::{Capabilities, ValidationFlags, Validator};
use std::path::Path;
use std::{env, fs, process};

/// Les effets du diaporama, avec ce que chacun partage avec d'autres.
const EFFETS: [(&str, &[&str]); 63] = [
    ("simple", &[]), ("neon", &[]), ("cercle", &[]), ("barres", &[]), ("glitch", &[]), ("blocs", &[]),
    ("kaleidoscope", &[]), ("cassette", &[]), ("eau", &[]), ("mosaique", &[]), ("eclatement", &[]),
    ("tranches", &[]), ("vitrail", &[]), ("fenetres", &[]), ("forme", &[]), ("carrousel", &[]),
    ("spectre", &[]), ("cadre", &[]), ("tunnel", &[]), ("mur", &[]), ("eventail", &[]), ("liquide", &[]),
    ("double", &[]), ("eclairs", &[]), ("collage", &[]), ("table", &["photo/poses"]),
    ("glitch_classique", &[]), ("cassette_classique", &[]), ("choc", &[]), ("grain_bd", &[]),
    ("page_bd", &[]), ("zoom", &[]), ("seisme", &[]), ("jeu_pistes", &["sky", "photo/decor"]),
    ("jeu_cibles", &["sky", "photo/decor"]), ("jeu_glisse", &["sky", "photo/decor"]),
    ("buee", &["steam", "photo/miroir"]), ("essuie", &["steam", "photo/miroir"]),
    ("page_tournee", &["photo/papier"]), ("page_dechiree", &["photo/papier"]), ("peinture", &[]),
    ("televiseur", &["letters", "set"]), ("mur_ecrans", &["letters", "set"]), ("planetes", &["earth"]),
    ("plein_air", &["sky", "people"]), ("wagon", &["sky", "rail", "pays"]),
    ("affiches", &["letters", "wall"]), ("maree", &["sky", "coast"]), ("incantation", &[]),
    ("impact", &["trucages"]), ("brouillard", &["brume"]), ("trainees", &["trucages"]),
    ("gribouillis", &["trucages"]), ("projecteurs", &["lumieres"]), ("trois_couleurs", &["lumieres"]),
    ("lumiere_noire", &["lumieres"]), ("lampe", &["lumieres"]), ("persiennes", &["lumieres"]),
    ("rideau", &["lumieres", "brume", "velours"]), ("orage", &["lumieres"]), ("musee", &["lumieres"]),
    ("miroir_brise", &[]), ("pluie", &["steam", "photo/miroir"]),
];
/// Les animations mises en scène, qui partagent des morceaux de décor.
const MISES_EN_SCENE: [(&str, &[&str]); 12] = [
    ("mist", &["steam"]), ("paint", &[]), ("house", &["sky"]), ("tube", &["letters", "set"]),
    ("posters", &["sky", "letters", "wall"]), ("orbit", &["letters", "earth"]),
    ("planets", &["letters", "earth"]), ("gazers", &["sky", "people"]),
    ("train", &["sky", "letters", "rail", "pays"]), ("shore", &["sky", "coast"]),
    ("cel", &["trucages", "brume"]), ("scenes_lumiere", &["lumieres"]),
];
const SIMPLES: [&str; 17] = [
    "spectrum", "waves", "particles", "ambience", "terrain", "tunnel", "sculpture", "city", "fractal",
    "elements", "retro", "galaxy", "y2k", "eighties", "seventies", "modern", "organic",
];

/// Les effets de texte, dans l'ordre de `EFFETS_DE_TEXTE` de l'application.
const TEXTES: [&str; 28] = [
    "gresille", "arc", "aurore", "anneaux", "flash", "double", "epines", "enseigne", "relief", "chrome", "ronde",
    "generique", "volets", "hologramme", "pixels", "combat", "blocs", "terminal", "decodage", "onomatopee",
    "graffiti", "affiche", "feu", "liquide", "eclats", "tranches", "glitch", "projecteurs",
];
/// Ce qu'un effet de texte peut redéfinir, et la version ordinaire.
const ORDINAIRES: [(&str, &str); 4] = [
    ("fn pose(", "fn pose(i: i32) -> vec4f { return vec4f(0.0, 0.0, 0.0, 1.0); }"),
    ("fn decor(", "fn decor(uv: vec2f) -> vec3f { return room(uv); }"),
    ("fn ground(", "fn ground() -> f32 { return 0.80; }"),
    ("const PAINTED", "const PAINTED = false;"),
];
/// Pose une image à demi transparente, comme celle d'un mot, telle quelle.
const CALQUE: &str = "@group(1) @binding(0) var image: texture_2d<f32>;
@group(1) @binding(1) var smp: sampler;
@fragment fn fs(in: Out) -> @location(0) vec4f { return textureSampleLevel(image, smp, in.uv, 0.0); }";

struct Tache {
    nom: String,
    source: String,
    /// Points d'entrée : sommet, puis fragment.
    entrees: Vec<(&'static str, &'static str, &'static str)>,
}

/// Dans le diaporama, la pluie tombait sans écouter la musique ; neige et poussière ne suivaient que les
/// graves. Chaque grain suit maintenant sa bande de fréquences, comme les braises et les paillettes.
fn particules_en_musique(base: String) -> String {
    let mut t = base;
    for (a, b) in [
        ("* 0.16; continue;", "* 0.16 * (0.45 + 1.3 * band((h - 0.72) / 0.28) + 0.35 * u.beat); continue;"),
        (
            "c += vec3f(1.0) * v * select(0.34, 0.75, kind == 2);",
            "c += vec3f(1.0) * v * select(0.34, 0.6, kind == 2) * (0.5 + select(1.3, 0.8, kind == 2) * band(g));",
        ),
        // Une neige qui laisse voir la photo : moins de flocons.
        ("let q = (p + move_) * n + k * 17.3; let id = floor(q); let h = hash(id); if (h < 0.35) { continue; } let g = hash(id + 4.0);", "let q = (p + move_) * n + k * 17.3; let id = floor(q); let h = hash(id); if (h < select(0.35, 0.6, kind == 2)) { continue; } let g = hash(id + 4.0);"),
    ] {
        assert!(t.contains(a), "particules : « {a} » introuvable, 36MusicPC a changé");
        t = t.replace(a, b);
    }
    t
}

fn main() {
    let args: Vec<String> = env::args().skip(1).collect();
    let [source, sortie] = &args[..] else {
        eprintln!("usage : shaders36 <shaders de 36MusicPC> <assets/visuels>");
        process::exit(2);
    };
    let lire = |nom: &str| {
        let t = fs::read_to_string(Path::new(source).join(format!("{nom}.wgsl")))
            .unwrap_or_else(|e| panic!("{nom} : {e}"))
            .replace("\r\n", "\n");
        if nom == "photo/base" { particules_en_musique(t) } else { t }
    };
    let avec = |noms: &[&str]| noms.iter().map(|n| lire(n)).collect::<Vec<_>>().join("\n");
    let image = || vec![("vs", "fs", "")];
    let mut taches: Vec<Tache> = Vec::new();
    for n in SIMPLES {
        taches.push(Tache { nom: n.into(), source: avec(&["common", n]), entrees: image() });
    }
    taches.push(Tache { nom: "milk".into(), source: avec(&["common", "milk"]), entrees: image() });
    taches.push(Tache { nom: "milk_show".into(), source: avec(&["common", "milk_show"]), entrees: image() });
    for (n, partage) in MISES_EN_SCENE {
        let parts: Vec<&str> = ["common", "tools"].into_iter().chain(partage.iter().copied()).chain([n]).collect();
        taches.push(Tache { nom: n.into(), source: avec(&parts), entrees: image() });
    }
    for (n, partage) in EFFETS {
        let nom = format!("photo/{n}");
        let parts: Vec<&str> =
            ["common", "tools", "photo/base"].into_iter().chain(partage.iter().copied()).chain([&nom[..]]).collect();
        taches.push(Tache { nom: format!("photo_{n}"), source: avec(&parts), entrees: image() });
    }
    taches.push(Tache {
        nom: "nuage".into(),
        source: format!("{}\n{}", lire("common"), nuage(&lire("nuage"))),
        entrees: image(),
    });
    taches.push(Tache {
        nom: "compose".into(),
        source: avec(&["common", "compose"]),
        entrees: vec![("vs", "blend", "_melange"), ("vs", "bright", "_clair"), ("vs", "soften", "_doux")],
    });
    for n in TEXTES {
        let propre = lire(&format!("text/{n}"));
        // OpenGL ES ne dit pas combien de réductions a une image : on le déduit de sa taille.
        let base = lire("text/base");
        let niveaux = "f32(textureNumLevels(plain)) - 1.0";
        assert!(base.contains(niveaux), "texte : « {niveaux} » introuvable, 36MusicPC a changé");
        let base = base.replace(
            niveaux, "floor(log2(f32(max(textureDimensions(plain).x, textureDimensions(plain).y))))",
        );
        let mut parts = vec![lire("common"), base];
        parts.extend(ORDINAIRES.iter().filter(|(nom, _)| !propre.contains(nom)).map(|(_, x)| x.to_string()));
        parts.push(propre);
        taches.push(Tache {
            nom: format!("texte_{n}"),
            source: parts.join("\n"),
            entrees: vec![("vs", "fs", ""), ("vs", "over", "_pose"), ("vs", "back", "_fond")],
        });
    }
    taches.push(Tache {
        nom: "calque".into(),
        source: format!("{}\n{CALQUE}", lire("common")),
        entrees: image(),
    });
    taches.push(Tache { nom: "show".into(), source: avec(&["common", "show"]), entrees: image() });
    for n in ["land", "swarm", "solid", "grid"] {
        taches.push(Tache {
            nom: n.into(),
            source: sans_calcul(n, &avec(&["common", "world/base", &format!("world/{n}")])),
            entrees: vec![
                ("vs", "advance", "_avance"),
                ("vs", "heaven", "_ciel"),
                ("vs3", "fs3", "_objet"),
                ("vs", "down", "_reduit"),
                ("vs", "post", "_fin"),
            ],
        });
    }

    let sortie = Path::new(sortie);
    fs::create_dir_all(sortie).unwrap();
    for f in fs::read_dir(sortie).unwrap().flatten() {
        if f.path().extension().is_some_and(|e| e == "frag" || e == "vert") {
            fs::remove_file(f.path()).unwrap();
        }
    }
    let (mut echecs, mut octets, mut fichiers) = (0, 0, 0);
    let mut plein = String::new();
    for t in &taches {
        let mut valide = Validator::new(ValidationFlags::all(), Capabilities::all());
        let module = match naga::front::wgsl::parse_str(&t.source) {
            Ok(m) => m,
            Err(e) => {
                eprintln!("{} : {}", t.nom, e.emit_to_string(&t.source));
                echecs += 1;
                continue;
            }
        };
        if let Err(e) = valide.validate(&module) {
            eprintln!("{} : {}", t.nom, e.emit_to_string(&t.source));
            echecs += 1;
            continue;
        }
        for (sommet, fragment, suffixe) in &t.entrees {
            for (entree, etape) in
                [(*sommet, naga::ShaderStage::Vertex), (*fragment, naga::ShaderStage::Fragment)]
            {
                let texte = match traduire(&module, entree, etape) {
                    Ok(x) => x,
                    Err(e) => {
                        eprintln!("{}{suffixe} {entree} : {e}", t.nom);
                        echecs += 1;
                        continue;
                    }
                };
                let nom = if etape == naga::ShaderStage::Vertex {
                    // Le triangle qui couvre l'écran est le même partout.
                    if entree == "vs" {
                        plein = texte;
                        continue;
                    }
                    format!("{}{suffixe}.vert", t.nom)
                } else {
                    format!("{}{suffixe}.frag", t.nom)
                };
                octets += texte.len();
                fichiers += 1;
                fs::write(sortie.join(nom), texte).unwrap();
            }
        }
    }
    fs::write(sortie.join("plein.vert"), plein).unwrap();
    println!("{fichiers} shaders, {} Ko, {echecs} échec(s)", octets / 1024);
    process::exit(i32::from(echecs > 0));
}

fn traduire(module: &naga::Module, entree: &str, etape: naga::ShaderStage) -> Result<String, String> {
    let mut m = module.clone();
    m.entry_points.retain(|e| e.name == entree && e.stage == etape);
    naga::compact::compact(&mut m, naga::compact::KeepUnused::No);
    let info = Validator::new(ValidationFlags::all(), Capabilities::all())
        .validate(&m)
        .map_err(|e| format!("{e:?}"))?;
    let options = glsl::Options {
        version: glsl::Version::Embedded { version: 300, is_webgl: false },
        // Les images de travail gardent le sens de 36MusicPC : première ligne en haut.
        writer_flags: glsl::WriterFlags::ADJUST_COORDINATE_SPACE,
        ..Default::default()
    };
    let pipeline =
        glsl::PipelineOptions { shader_stage: etape, entry_point: entree.into(), multiview: None };
    let mut texte = String::new();
    glsl::Writer::new(&mut texte, &m, &info, &options, &pipeline, Default::default())
        .map_err(|e| e.to_string())?
        .write()
        .map_err(|e| e.to_string())?;
    Ok(adapter(&texte))
}

/// Ce que les téléphones demandent en plus.
fn adapter(texte: &str) -> String {
    let mut t = texte.to_string();
    // ⚠️ `smoothstep` avec des bornes inversées n'est pas défini en GLSL, et les shaders s'en servent
    // partout. Une fonction à nous donne le même résultat sur toutes les cartes graphiques.
    if t.contains("smoothstep(") {
        let mut aide = String::new();
        t = t.replace("smoothstep(", "lisse(");
        for ty in ["float", "vec2", "vec3", "vec4"] {
            aide.push_str(&format!(
                "{ty} lisse({ty} a, {ty} b, {ty} x) {{ {ty} t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }}\n"
            ));
        }
        let fin = t.rfind("precision highp int;").map(|i| i + "precision highp int;".len()).unwrap();
        t.insert_str(fin, &format!("\n{aide}"));
    }
    // Retraits et lignes vides ne servent qu'à la lecture : un tiers du poids en moins.
    t.lines().map(str::trim_start).filter(|l| !l.is_empty()).collect::<Vec<_>>().join("\n") + "\n"
}

/// Remplace la mémoire et les calculs d'un monde par des images : OpenGL ES 3.0 n'en a pas d'autre.
fn sans_calcul(nom: &str, source: &str) -> String {
    let mut s = source.to_string();
    let mut change = |a: &str, b: &str| {
        assert!(s.contains(a), "{nom} : « {a} » introuvable, 36MusicPC a changé");
        s = s.replace(a, b);
    };
    change("@group(1) @binding(0) var<storage, read_write> made: array<vec4f>;\n", "@group(1) @binding(0) var other: texture_2d<f32>;\n");
    let lecture = if nom == "swarm" {
        // Deux images : position et vie, vitesse et teinte.
        "@group(1) @binding(1) var memory: texture_2d<f32>;\nfn cell(i: u32) -> vec4f { let k = i / 2u; let w = textureDimensions(memory).x; let at = vec2u(k % w, k / w); if (i % 2u == 0u) { return textureLoad(memory, at, 0); } return textureLoad(other, at, 0); }"
    } else {
        "@group(1) @binding(1) var memory: texture_2d<f32>;\nfn cell(i: u32) -> vec4f { let w = textureDimensions(memory).x; return textureLoad(memory, vec2u(i % w, i / w), 0); }"
    };
    change("@group(1) @binding(1) var<storage, read> cells: array<vec4f>;", lecture);
    change("var deep: texture_depth_multisampled_2d;", "var deep: texture_2d<f32>;");
    change("textureLoad(deep, vec2i(in.uv * size), 0)", "textureLoad(deep, vec2i(in.uv * size), 0).x");
    // Mémoire du spectre : une image de 16 sur 128, dont on n'écrit que les rangées nouvelles.
    change(
        "fn keep(g: vec3u) {\n  let now = i32(u.ground.x); let row = now - i32(g.y); if (row < i32(u.ground.z) && u.ground.w < 0.5) { return; }\n  let at = ((row % PAST) + PAST) % PAST; made[u32(at) * 16u + g.x] = select(u.bands[g.x], vec4f(0.0), u.ground.w > 0.5 && g.y > 0u);\n}",
        "fn keep(pos: vec4f) -> vec4f {\n  let g = vec2i(pos.xy); let now = i32(u.ground.x); let age = (((now - g.y) % PAST) + PAST) % PAST; if (now - age < i32(u.ground.z) && u.ground.w < 0.5) { discard; }\n  return select(u.bands[g.x], vec4f(0.0), u.ground.w > 0.5 && age > 0);\n}",
    );
    match nom {
        "land" => change(
            "@compute @workgroup_size(8, 8) fn advance(@builtin(global_invocation_id) g: vec3u) {\n  let r0 = i32(u.ground.x); let r = r0 + i32(g.y); if (r < i32(u.ground.z) && u.ground.w < 0.5) { return; } made[place_(i32(g.x), r)] = raise(i32(g.x), r);\n}",
            "@fragment fn advance(in: Out) -> @location(0) vec4f {\n  let g = vec2i(in.pos.xy); let r0 = i32(u.ground.x); let r = r0 + (((g.y - r0) % D) + D) % D; if (r < i32(u.ground.z) && u.ground.w < 0.5) { discard; } return raise(g.x, r);\n}",
        ),
        "swarm" => {
            change(
                "@compute @workgroup_size(64) fn advance(@builtin(global_invocation_id) g: vec3u) {\n  let i = g.x; if (i >= GRAINS) { return; } var p = made[i * 2u]; var s = made[i * 2u + 1u];",
                "struct Grain { @location(0) p: vec4f, @location(1) s: vec4f };\n@fragment fn advance(in: Out) -> Grain {\n  let i = u32(in.pos.y) * textureDimensions(memory).x + u32(in.pos.x); var p = cell(i * 2u); var s = cell(i * 2u + 1u);",
            );
            change("  made[i * 2u] = p; made[i * 2u + 1u] = s;\n}", "  return Grain(p, s);\n}");
        }
        _ => change(
            "fn advance(@builtin(global_invocation_id) g: vec3u) { keep(g); }",
            "fn advance(in: Out) -> @location(0) vec4f { return keep(in.pos); }",
        ),
    }
    if nom == "solid" || nom == "grid" {
        s = s.replace("@compute @workgroup_size(16, 8) fn advance", "@fragment fn advance");
    }
    crochets(&s)
}

/// Le volume de bruit, une tranche par dessin : ici, son numéro vient des données et non du sommet.
fn nuage(source: &str) -> String {
    let debut = source.find("struct Slice").expect("nuage : 36MusicPC a changé");
    let fin = source.find("fn three(").expect("nuage : 36MusicPC a changé");
    let mut s = format!("{}{}", &source[..debut], &source[fin..]);
    for (a, b) in [("fn fs(in: Slice)", "fn fs(in: Out)"), ("f32(in.z) + 0.5", "u.look.x + 0.5")] {
        assert!(s.contains(a), "nuage : « {a} » introuvable, 36MusicPC a changé");
        s = s.replace(a, b);
    }
    s
}

/// `cells[x]` devient `cell(x)`, crochets imbriqués compris.
fn crochets(source: &str) -> String {
    let mut sortie = String::new();
    let mut reste = source;
    while let Some(i) = reste.find("cells[") {
        sortie.push_str(&reste[..i]);
        let dedans = &reste[i + 6..];
        let mut niveau = 1;
        let fin = dedans
            .char_indices()
            .find(|(_, c)| {
                niveau += match c { '[' => 1, ']' => -1, _ => 0 };
                niveau == 0
            })
            .map(|(k, _)| k)
            .expect("crochet jamais fermé");
        sortie.push_str(&format!("cell({})", crochets(&dedans[..fin])));
        reste = &dedans[fin + 1..];
    }
    sortie + reste
}
