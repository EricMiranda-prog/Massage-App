import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, prune, dedup, quantize, join, flatten } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import { writeFileSync } from 'fs';

const MAP = {
  temporal: /^Temporalis muscle$/,
  masseter: /^(Superficial|Deep) part of masseter$/,
  ecm: /^Sternocleidomastoid muscle$/,
  escalenos: /^Scalenus (anterior|medius|posterior) muscle$/,
  peitoral: /pectoralis major( muscle)?\)?$/,
  serratil: /^Serratus anterior muscle$/,
  'deltoide-ant': /^(Clavicular|Acromial) part of deltoid muscle$/,
  'deltoide-post': /^Scapular spinal part of deltoid muscle$/,
  biceps: /head of biceps brachii$/,
  'flexores-antebraco': /^(Flexor carpi radialis|Humeral head of flexor carpi ulnaris|Humero-ulnar head of flexor digitorum superficialis|Radial head of flexor digitorum superficialis|Palmaris longus muscle)$/,
  tenar: /^(Abductor pollicis brevis|Opponens pollicis muscle|Superficial head of flexor pollicis brevis)$/,
  'reto-abdominal': /^Rectus abdominis muscle$/,
  obliquos: /^External abdominal oblique muscle$/,
  tfl: /^Tensor fasciae latae$/,
  quadriceps: /^(Rectus femoris|Vastus medialis) muscle$/,
  'vasto-lateral': /^(Vastus lateralis muscle|Iliotibial tract)$/,
  adutores: /^(Adductor longus|Gracilis muscle|Pectineus muscle|Adductor magnus)$/,
  'tibial-anterior': /^Tibialis anterior muscle$/,
  fibulares: /^Fibularis (longus|brevis) muscle$/,
  suboccipitais: /^(Rectus posterior (major|minor) capitis|Obliquus (inferior|superior) capitis) muscle$/,
  'trapezio-sup': /^Ascending part of trapezius muscle$/  /* Z-Anatomy troca os rótulos: a parte "Ascending" é a de cima */,
  'trapezio-medio': /^(Transverse|Descending) part of trapezius muscle$/,
  levantador: /^Levator scapulae$/,
  romboides: /^Rhomboid (major|minor) muscle$/,
  infraespinal: /^Infraspinatus muscle$/,
  latissimo: /^Latissimus dorsi muscle$/,
  triceps: /head of triceps brachii$/,
  'extensores-antebraco': /^(Extensor carpi radialis (longus|brevis)|Extensor digitorum|Humeral head of extensor carpi ulnaris|Brachioradialis muscle)$/,
  eretores: /^(Iliocostalis (lumborum|thoracis)|Longissimus thoracis|Spinalis thoracis) muscle$/,
  'quadrado-lombar': /^Quadratus lumborum muscle$/,
  'gluteo-medio': /^Gluteus medius muscle$/,
  'gluteo-max': /^Gluteus maximus muscle$/,
  piriforme: /^Piriformis muscle$/,
  isquiotibiais: /^(Long head of biceps femoris|Short head of biceps femoris|Semitendinosus muscle|Semimembranosus muscle)$/,
  gastrocnemio: /head of gastrocnemius$/,
  soleo: /^Soleus muscle$/,
  'fascia-plantar': /^Plantar aponeurosis$/,
};
const EXCLUDE = /^(lateral|medial|superior|inferior) rectus muscle$|levator palpebrae|bursa|fascia|sheath|ligament|retinacul|septum|tendon|aponeurosis|ocul|rectus (superior|inferior|medialis|lateralis)$|oblique muscle$|laryn|pharyn|glossus|tongue|arytenoid|cricothyroid|thyro|hyoid|perine|levator ani|coccyge|intercostal|diaphragm|tympani|stapedius|auricular|uvul|palat|sphincter|interossei|lumbrical|ischiocavern|bulbospong|transversus|cremaster|vocalis|epiglott|subcostal|levatores costarum|rotatores|multifid|interspinal|intertransvers|psoas|iliacus|obturator|gemellus|quadratus femoris|longus colli|longus capitis|rectus anterior capitis|rectus lateralis capitis|tarsal|ciliary|dartos|suspensory|frenul|mentalis|nasalis|procerus|risorius|levator labii|depressor|zygomatic|buccinator|orbicularis|corrugator|platysma/i;

await MeshoptSimplifier.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read('muscles.glb');
const root = doc.getRoot();
await doc.transform(flatten());

const counts = {}; let keep = 0, drop = 0;
const ctxMat = doc.createMaterial('context').setBaseColorFactor([0.8, 0.6, 0.55, 1]);
const tgtMat = {};
for (const n of root.listNodes()) {
  const mesh = n.getMesh();
  if (!mesh) continue;
  const raw = n.getName();
  const side = raw.endsWith('.r') ? 'r' : raw.endsWith('.l') ? 'l' : 'c';
  const base = raw.replace(/\.(r|l)$/, '').replace(/^\(|\)$/g, '').trim();
  let id = null;
  for (const [k, re] of Object.entries(MAP)) if (re.test(base) || re.test(raw.replace(/\.(r|l)$/, ''))) { id = k; break; }
  if (id) {
    counts[id] = (counts[id] || 0) + 1;
    const mat = (tgtMat[id] ??= doc.createMaterial('m:' + id).setBaseColorFactor([0.8, 0.6, 0.55, 1]));
    for (const p of mesh.listPrimitives()) { p.setMaterial(mat); for (const s of p.listSemantics()) if (s !== 'POSITION' && s !== 'NORMAL') p.setAttribute(s, null); }
    n.setName(`m:${id}:${side}:${base}`);
    mesh.setName(n.getName());
    keep++;
  } else if (EXCLUDE.test(base) || !/muscle|head of|part of|tract|minimus|magnus|brevis|longus|latae|scapulae|pollicis|hallucis|digiti|carpi|radialis|ulnaris/i.test(base)) {
    n.dispose(); drop++;
  } else {
    for (const p of mesh.listPrimitives()) { p.setMaterial(ctxMat); for (const s of p.listSemantics()) if (s !== 'POSITION' && s !== 'NORMAL') p.setAttribute(s, null); }
    n.setName('ctx:' + side + ':' + base);
    keep++;
  }
}
for (const m of root.listMaterials()) if (m !== ctxMat && !Object.values(tgtMat).includes(m)) m.dispose();
console.log('kept', keep, 'dropped', drop);
const missing = Object.keys(MAP).filter(k => !counts[k]);
console.log('targets', Object.keys(counts).length, 'missing', missing, counts);

await doc.transform(
  prune(), dedup(),
  weld(),
  simplify({ simplifier: MeshoptSimplifier, ratio: Number(process.env.RATIO || 0.12), error: 0.002, lockBorder: false }),
);
// juntar o contexto num só desenho
await doc.transform(join({ keepNamed: false, filter: (n) => !n.getName().startsWith('m:') }));
await doc.transform(prune(), quantize());
for (const n of root.listNodes()) if (n.getMesh() && !n.getName().startsWith('m:')) { n.setName('ctx'); n.getMesh().setName('ctx'); }
let tris = 0; for (const m of root.listMeshes()) for (const p of m.listPrimitives()) tris += p.getIndices().getCount() / 3;
console.log('tris', tris, 'meshes', root.listMeshes().length);
doc.createExtension((await import('@gltf-transform/extensions')).EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: 'filter' });
await io.write('body.glb', doc);
