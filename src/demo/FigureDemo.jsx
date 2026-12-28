import { useEffect, useRef } from "react";

const START = {
  head: [100, 34],
  neck: [100, 50],
  chest: [100, 78],
  pelvis: [100, 118],
  shL: [78, 74],
  shR: [122, 74],
  elL: [70, 104],
  elR: [130, 104],
  haL: [66, 132],
  haR: [134, 132],
  hpL: [90, 120],
  hpR: [110, 120],
  knL: [88, 162],
  knR: [112, 162],
  ftL: [86, 204],
  ftR: [114, 204],
};

function pose(overrides) {
  return { ...START, ...overrides };
}

const DEMOS = {
  walk: {
    a: pose({
      knL: [78, 160],
      ftL: [64, 200],
      knR: [124, 158],
      ftR: [136, 198],
      haL: [58, 118],
      haR: [142, 128],
    }),
    b: pose({
      knL: [122, 158],
      ftL: [134, 198],
      knR: [80, 160],
      ftR: [66, 200],
      haL: [58, 128],
      haR: [142, 118],
    }),
    props: "treadmill",
  },
  foam: {
    a: pose({
      head: [58, 118],
      neck: [74, 122],
      chest: [104, 128],
      pelvis: [138, 136],
      shL: [96, 112],
      shR: [108, 140],
      elL: [78, 96],
      elR: [86, 150],
      haL: [62, 108],
      haR: [64, 128],
      hpL: [136, 128],
      hpR: [142, 146],
      knL: [158, 168],
      knR: [164, 176],
      ftL: [150, 204],
      ftR: [168, 204],
    }),
    b: pose({
      head: [52, 96],
      neck: [70, 108],
      chest: [102, 118],
      pelvis: [138, 136],
      shL: [94, 104],
      shR: [106, 132],
      elL: [74, 84],
      elR: [82, 142],
      haL: [56, 92],
      haR: [58, 112],
      hpL: [136, 128],
      hpR: [142, 146],
      knL: [158, 168],
      knR: [164, 176],
      ftL: [150, 204],
      ftR: [168, 204],
    }),
    props: "roller",
  },
  openbook: {
    a: pose({
      head: [70, 78],
      neck: [82, 92],
      chest: [104, 112],
      pelvis: [132, 128],
      shL: [96, 100],
      shR: [112, 124],
      elL: [78, 118],
      elR: [96, 138],
      haL: [70, 136],
      haR: [84, 148],
      knL: [150, 150],
      knR: [156, 164],
      ftL: [176, 168],
      ftR: [180, 180],
    }),
    b: pose({
      head: [78, 62],
      neck: [88, 80],
      chest: [108, 104],
      pelvis: [132, 128],
      shL: [100, 92],
      shR: [118, 112],
      elL: [118, 70],
      elR: [96, 138],
      haL: [138, 52],
      haR: [84, 148],
      knL: [150, 150],
      knR: [156, 164],
      ftL: [176, 168],
      ftR: [180, 180],
    }),
    props: "mat",
  },
  hipswitch: {
    a: pose({
      head: [100, 48],
      neck: [100, 64],
      chest: [100, 90],
      pelvis: [100, 128],
      knL: [62, 150],
      ftL: [48, 188],
      knR: [138, 150],
      ftR: [168, 168],
      haL: [78, 150],
      haR: [122, 150],
    }),
    b: pose({
      head: [100, 48],
      neck: [100, 64],
      chest: [100, 90],
      pelvis: [100, 128],
      knL: [62, 150],
      ftL: [32, 168],
      knR: [138, 150],
      ftR: [152, 188],
      haL: [78, 150],
      haR: [122, 150],
    }),
    props: "mat",
  },
  bridge: {
    a: pose({
      head: [46, 150],
      neck: [62, 150],
      chest: [92, 152],
      pelvis: [128, 156],
      shL: [86, 140],
      shR: [90, 164],
      elL: [70, 132],
      elR: [74, 172],
      haL: [54, 128],
      haR: [58, 176],
      knL: [156, 128],
      knR: [160, 168],
      ftL: [176, 168],
      ftR: [180, 188],
    }),
    b: pose({
      head: [46, 150],
      neck: [62, 146],
      chest: [92, 132],
      pelvis: [128, 118],
      shL: [86, 122],
      shR: [90, 146],
      elL: [70, 128],
      elR: [74, 168],
      haL: [54, 128],
      haR: [58, 176],
      knL: [156, 128],
      knR: [160, 168],
      ftL: [176, 168],
      ftR: [180, 188],
    }),
    props: "mat",
  },
  squat: {
    a: pose({
      haL: [92, 86],
      haR: [108, 86],
      elL: [84, 100],
      elR: [116, 100],
    }),
    b: pose({
      head: [100, 62],
      neck: [100, 76],
      chest: [100, 100],
      pelvis: [100, 138],
      shL: [78, 96],
      shR: [122, 96],
      elL: [86, 112],
      elR: [114, 112],
      haL: [92, 104],
      haR: [108, 104],
      knL: [74, 164],
      knR: [126, 164],
      ftL: [70, 204],
      ftR: [130, 204],
    }),
    props: "kb-chest",
  },
  trxrow: {
    a: pose({
      head: [128, 58],
      neck: [118, 70],
      chest: [100, 92],
      pelvis: [78, 124],
      shL: [92, 86],
      shR: [112, 98],
      elL: [78, 70],
      elR: [108, 78],
      haL: [70, 52],
      haR: [96, 54],
      ftL: [58, 204],
      ftR: [78, 204],
      knL: [66, 164],
      knR: [84, 164],
    }),
    b: pose({
      head: [112, 70],
      neck: [106, 82],
      chest: [96, 100],
      pelvis: [82, 126],
      shL: [90, 94],
      shR: [108, 104],
      elL: [108, 92],
      elR: [124, 100],
      haL: [118, 78],
      haR: [132, 84],
      ftL: [58, 204],
      ftR: [78, 204],
      knL: [68, 164],
      knR: [86, 164],
    }),
    props: "trx",
  },
  hinge: {
    a: pose({
      haL: [90, 128],
      haR: [110, 128],
    }),
    b: pose({
      head: [138, 78],
      neck: [124, 86],
      chest: [104, 100],
      pelvis: [86, 124],
      shL: [96, 96],
      shR: [112, 108],
      elL: [108, 124],
      elR: [122, 132],
      haL: [116, 150],
      haR: [128, 156],
      knL: [84, 164],
      knR: [100, 164],
      ftL: [82, 204],
      ftR: [104, 204],
    }),
    props: "db-hands",
  },
  ytw: {
    a: pose({
      head: [118, 62],
      neck: [110, 74],
      chest: [98, 96],
      pelvis: [84, 128],
      haL: [78, 78],
      haR: [108, 82],
      elL: [86, 80],
      elR: [112, 84],
      ftL: [64, 204],
      ftR: [82, 204],
    }),
    b: pose({
      head: [118, 62],
      neck: [110, 74],
      chest: [98, 96],
      pelvis: [84, 128],
      haL: [70, 48],
      haR: [128, 52],
      elL: [82, 62],
      elR: [120, 66],
      ftL: [64, 204],
      ftR: [82, 204],
    }),
    props: "trx",
  },
  backext: {
    a: pose({
      head: [128, 92],
      neck: [116, 100],
      chest: [100, 116],
      pelvis: [86, 140],
      ftL: [70, 204],
      ftR: [92, 204],
    }),
    b: pose({
      head: [108, 58],
      neck: [104, 74],
      chest: [100, 100],
      pelvis: [92, 136],
      ftL: [74, 204],
      ftR: [96, 204],
    }),
    props: "machine",
  },
  deadbug: {
    a: pose({
      head: [48, 132],
      neck: [64, 132],
      chest: [92, 134],
      pelvis: [124, 136],
      haL: [92, 96],
      haR: [100, 96],
      elL: [90, 114],
      elR: [98, 114],
      knL: [140, 104],
      knR: [148, 112],
      ftL: [140, 78],
      ftR: [156, 86],
    }),
    b: pose({
      head: [48, 132],
      neck: [64, 132],
      chest: [92, 134],
      pelvis: [124, 136],
      haL: [70, 108],
      haR: [100, 96],
      elL: [78, 118],
      elR: [98, 114],
      knL: [168, 128],
      knR: [148, 112],
      ftL: [196, 132],
      ftR: [156, 86],
    }),
    props: "mat",
  },
  lunge: {
    a: pose({
      head: [96, 40],
      neck: [96, 56],
      chest: [96, 84],
      pelvis: [98, 122],
      knL: [78, 160],
      ftL: [70, 204],
      knR: [128, 158],
      ftR: [148, 200],
      haL: [70, 96],
      haR: [118, 92],
      elL: [78, 88],
      elR: [112, 84],
    }),
    b: pose({
      head: [96, 62],
      neck: [96, 78],
      chest: [96, 104],
      pelvis: [100, 140],
      knL: [72, 172],
      ftL: [64, 204],
      knR: [136, 188],
      ftR: [156, 204],
      haL: [68, 118],
      haR: [120, 114],
      elL: [76, 108],
      elR: [114, 106],
    }),
    props: "trx",
  },
  "machine-row": {
    a: pose({
      head: [78, 70],
      chest: [96, 104],
      pelvis: [108, 140],
      haL: [58, 108],
      haR: [70, 116],
      elL: [70, 108],
      elR: [82, 116],
      ftL: [96, 204],
      ftR: [118, 204],
    }),
    b: pose({
      head: [78, 70],
      chest: [96, 104],
      pelvis: [108, 140],
      haL: [108, 100],
      haR: [120, 108],
      elL: [118, 96],
      elR: [130, 104],
      ftL: [96, 204],
      ftR: [118, 204],
    }),
    props: "machine",
  },
  chop: {
    a: pose({
      head: [100, 58],
      neck: [100, 74],
      chest: [100, 98],
      pelvis: [100, 132],
      knL: [86, 168],
      ftL: [78, 204],
      knR: [124, 150],
      ftR: [132, 188],
      haL: [128, 52],
      haR: [140, 58],
      elL: [118, 68],
      elR: [130, 72],
    }),
    b: pose({
      head: [92, 62],
      neck: [94, 78],
      chest: [96, 102],
      pelvis: [100, 132],
      knL: [86, 168],
      ftL: [78, 204],
      knR: [124, 150],
      ftR: [132, 188],
      haL: [62, 128],
      haR: [74, 134],
      elL: [74, 112],
      elR: [86, 116],
    }),
    props: "db-hands",
  },
  chestpress: {
    a: pose({
      head: [70, 78],
      chest: [92, 112],
      pelvis: [104, 148],
      haL: [78, 108],
      haR: [86, 120],
      ftL: [92, 204],
      ftR: [114, 204],
    }),
    b: pose({
      head: [70, 78],
      chest: [92, 112],
      pelvis: [104, 148],
      haL: [128, 104],
      haR: [136, 116],
      elL: [112, 106],
      elR: [120, 118],
      ftL: [92, 204],
      ftR: [114, 204],
    }),
    props: "machine",
  },
  legcurl: {
    a: pose({
      head: [72, 70],
      chest: [90, 104],
      pelvis: [104, 140],
      knL: [128, 148],
      knR: [136, 156],
      ftL: [164, 156],
      ftR: [172, 164],
    }),
    b: pose({
      head: [72, 70],
      chest: [90, 104],
      pelvis: [104, 140],
      knL: [128, 148],
      knR: [136, 156],
      ftL: [132, 188],
      ftR: [140, 196],
    }),
    props: "machine",
  },
  slam: {
    a: pose({
      haL: [86, 48],
      haR: [114, 48],
      elL: [80, 70],
      elR: [120, 70],
      head: [100, 40],
    }),
    b: pose({
      head: [112, 58],
      neck: [108, 72],
      chest: [104, 96],
      pelvis: [96, 128],
      haL: [128, 150],
      haR: [140, 156],
      elL: [118, 124],
      elR: [130, 130],
      knL: [84, 164],
      knR: [118, 166],
    }),
    props: "ball",
  },
  legpress: {
    a: pose({
      head: [64, 86],
      chest: [86, 118],
      pelvis: [104, 150],
      knL: [132, 128],
      knR: [140, 140],
      ftL: [156, 108],
      ftR: [164, 120],
    }),
    b: pose({
      head: [64, 86],
      chest: [86, 118],
      pelvis: [104, 150],
      knL: [140, 136],
      knR: [148, 148],
      ftL: [176, 128],
      ftR: [184, 140],
    }),
    props: "machine",
  },
  ohpress: {
    a: pose({
      head: [100, 58],
      neck: [100, 74],
      chest: [100, 98],
      pelvis: [100, 132],
      knL: [86, 168],
      ftL: [80, 204],
      knR: [122, 150],
      ftR: [130, 188],
      haR: [124, 86],
      elR: [128, 108],
    }),
    b: pose({
      head: [100, 58],
      neck: [100, 74],
      chest: [100, 98],
      pelvis: [100, 132],
      knL: [86, 168],
      ftL: [80, 204],
      knR: [122, 150],
      ftR: [130, 188],
      haR: [118, 36],
      elR: [120, 62],
    }),
    props: "db-right",
  },
  hipthrust: {
    a: pose({
      head: [52, 118],
      neck: [68, 124],
      chest: [92, 136],
      pelvis: [124, 168],
      knL: [150, 140],
      knR: [156, 156],
      ftL: [158, 196],
      ftR: [170, 200],
    }),
    b: pose({
      head: [52, 118],
      neck: [68, 120],
      chest: [92, 124],
      pelvis: [124, 124],
      knL: [150, 140],
      knR: [156, 156],
      ftL: [158, 196],
      ftR: [170, 200],
    }),
    props: "bench",
  },
  dbrow: {
    a: pose({
      head: [132, 78],
      neck: [118, 86],
      chest: [100, 100],
      pelvis: [82, 118],
      haL: [78, 96],
      haR: [112, 148],
      knL: [70, 150],
      ftL: [62, 188],
      knR: [96, 160],
      ftR: [108, 204],
    }),
    b: pose({
      head: [132, 78],
      neck: [118, 86],
      chest: [100, 100],
      pelvis: [82, 118],
      haL: [78, 96],
      haR: [96, 112],
      elR: [108, 100],
      knL: [70, 150],
      ftL: [62, 188],
      knR: [96, 160],
      ftR: [108, 204],
    }),
    props: "bench",
  },
  halo: {
    a: pose({
      haL: [88, 70],
      haR: [112, 70],
      elL: [80, 90],
      elR: [120, 90],
    }),
    b: pose({
      haL: [78, 42],
      haR: [122, 42],
      elL: [70, 58],
      elR: [130, 58],
      head: [100, 36],
    }),
    props: "kb-halo",
  },
  carry: {
    a: pose({
      haR: [128, 132],
      elR: [126, 108],
      knL: [84, 160],
      ftL: [76, 200],
      knR: [118, 162],
      ftR: [124, 204],
    }),
    b: pose({
      haR: [128, 132],
      elR: [126, 108],
      knL: [90, 162],
      ftL: [88, 204],
      knR: [120, 158],
      ftR: [136, 198],
    }),
    props: "kb-side",
  },
  child: {
    a: pose({
      head: [58, 150],
      neck: [74, 146],
      chest: [100, 142],
      pelvis: [132, 150],
      haL: [40, 168],
      haR: [44, 180],
      knL: [140, 176],
      knR: [150, 184],
      ftL: [168, 188],
      ftR: [176, 196],
    }),
    b: pose({
      head: [52, 158],
      neck: [70, 152],
      chest: [98, 148],
      pelvis: [134, 156],
      haL: [34, 176],
      haR: [38, 188],
      knL: [142, 180],
      knR: [152, 188],
      ftL: [170, 192],
      ftR: [178, 200],
    }),
    props: "mat",
  },
  downdog: {
    a: pose({
      head: [70, 118],
      neck: [82, 108],
      chest: [104, 96],
      pelvis: [132, 78],
      haL: [52, 168],
      haR: [60, 180],
      elL: [60, 140],
      elR: [68, 150],
      knL: [150, 140],
      knR: [158, 150],
      ftL: [164, 196],
      ftR: [174, 200],
    }),
    b: pose({
      head: [74, 124],
      neck: [86, 112],
      chest: [108, 98],
      pelvis: [136, 72],
      haL: [52, 168],
      haR: [60, 180],
      knL: [152, 136],
      knR: [160, 146],
      ftL: [166, 196],
      ftR: [176, 200],
    }),
    props: "mat",
  },
  hiphold: {
    a: pose({
      head: [100, 52],
      neck: [100, 68],
      chest: [100, 94],
      pelvis: [100, 130],
      knL: [64, 152],
      ftL: [50, 190],
      knR: [136, 152],
      ftR: [164, 170],
    }),
    b: pose({
      head: [78, 78],
      neck: [86, 90],
      chest: [96, 108],
      pelvis: [104, 132],
      knL: [64, 152],
      ftL: [50, 190],
      knR: [136, 152],
      ftR: [164, 170],
      haL: [70, 140],
      haR: [88, 148],
    }),
    props: "mat",
  },
  sidelunge: {
    a: pose({}),
    b: pose({
      head: [118, 70],
      neck: [114, 84],
      chest: [110, 108],
      pelvis: [108, 142],
      knL: [78, 168],
      ftL: [62, 204],
      knR: [138, 176],
      ftR: [156, 204],
      haL: [86, 120],
      haR: [132, 118],
    }),
    props: "mat",
  },
  sauna: {
    a: pose({
      head: [100, 70],
      neck: [100, 86],
      chest: [100, 112],
      pelvis: [100, 146],
      knL: [84, 176],
      knR: [116, 176],
      ftL: [80, 204],
      ftR: [120, 204],
      haL: [78, 140],
      haR: [122, 140],
    }),
    b: pose({
      head: [100, 74],
      neck: [100, 90],
      chest: [100, 116],
      pelvis: [100, 148],
      knL: [84, 176],
      knR: [116, 176],
      ftL: [80, 204],
      ftR: [120, 204],
      haL: [76, 144],
      haR: [124, 144],
    }),
    props: "sauna",
  },
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixPose(a, b, t) {
  const out = {};
  for (const key of Object.keys(a)) {
    out[key] = [lerp(a[key][0], b[key][0], t), lerp(a[key][1], b[key][1], t)];
  }
  return out;
}

function ease(t) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

function line(p, q) {
  return `M${p[0]} ${p[1]} L${q[0]} ${q[1]}`;
}

export default function FigureDemo({ demo }) {
  const svgRef = useRef(null);
  const spec = DEMOS[demo] || DEMOS.walk;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    let frame = 0;
    let start = performance.now();
    const duration = 2200;

    const draw = (now) => {
      const cycle = ((now - start) % duration) / duration;
      const ping = cycle < 0.5 ? cycle * 2 : (1 - cycle) * 2;
      const t = ease(ping);
      const p = mixPose(spec.a, spec.b, t);
      const bones = [
        ["neck", "chest"],
        ["chest", "pelvis"],
        ["shL", "elL"],
        ["elL", "haL"],
        ["shR", "elR"],
        ["elR", "haR"],
        ["shL", "shR"],
        ["hpL", "knL"],
        ["knL", "ftL"],
        ["hpR", "knR"],
        ["knR", "ftR"],
        ["hpL", "hpR"],
      ];
      svg.querySelector("[data-bones]").setAttribute(
        "d",
        bones.map(([a, b]) => line(p[a], p[b])).join(" "),
      );
      const head = svg.querySelector("[data-head]");
      head.setAttribute("cx", p.head[0]);
      head.setAttribute("cy", p.head[1]);
      const neck = svg.querySelector("[data-neck]");
      neck.setAttribute("x1", p.head[0]);
      neck.setAttribute("y1", p.head[1] + 10);
      neck.setAttribute("x2", p.neck[0]);
      neck.setAttribute("y2", p.neck[1]);
      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [spec]);

  return (
    <div className="demo-stage" aria-hidden="true">
      <svg ref={svgRef} viewBox="0 0 220 230" className="demo-svg">
        <rect x="8" y="8" width="204" height="214" rx="18" fill="#e7f0ea" />
        {spec.props === "mat" || spec.props === "roller" ? (
          <rect x="28" y="196" width="164" height="10" rx="4" fill="#c9b48a" />
        ) : null}
        {spec.props === "roller" ? (
          <rect x="96" y="148" width="54" height="16" rx="8" fill="#1b4d3e" />
        ) : null}
        {spec.props === "treadmill" ? (
          <g>
            <rect x="36" y="198" width="148" height="12" rx="4" fill="#1b4d3e" />
            <rect x="168" y="70" width="10" height="128" rx="3" fill="#8aa399" />
          </g>
        ) : null}
        {spec.props === "trx" ? (
          <g>
            <path d="M110 18 L86 70" stroke="#1b4d3e" strokeWidth="3" />
            <path d="M110 18 L134 70" stroke="#1b4d3e" strokeWidth="3" />
            <circle cx="110" cy="16" r="4" fill="#c4a35a" />
          </g>
        ) : null}
        {spec.props === "machine" ? (
          <rect x="48" y="150" width="70" height="18" rx="6" fill="#8aa399" />
        ) : null}
        {spec.props === "bench" ? (
          <rect x="40" y="128" width="70" height="12" rx="3" fill="#8aa399" />
        ) : null}
        {spec.props === "sauna" ? (
          <g>
            <rect x="36" y="168" width="148" height="14" rx="3" fill="#c4a35a" />
            <path d="M70 48c8-10 8-18 0-26" stroke="#c4a35a" strokeWidth="3" fill="none" />
            <path d="M110 42c8-10 8-18 0-26" stroke="#c4a35a" strokeWidth="3" fill="none" />
            <path d="M150 48c8-10 8-18 0-26" stroke="#c4a35a" strokeWidth="3" fill="none" />
          </g>
        ) : null}
        <path data-bones="" fill="none" stroke="#1b4d3e" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <line data-neck="" stroke="#1b4d3e" strokeWidth="7" strokeLinecap="round" />
        <circle data-head="" r="12" fill="#f4f0e6" stroke="#1b4d3e" strokeWidth="4" />
        {spec.props === "kb-chest" || spec.props === "kb-halo" ? (
          <circle cx="100" cy={spec.props === "kb-halo" ? 48 : 92} r="8" fill="#c4a35a" />
        ) : null}
        {spec.props === "kb-side" ? <circle cx="132" cy="140" r="8" fill="#c4a35a" /> : null}
        {spec.props === "db-hands" || spec.props === "db-right" ? (
          <circle cx={spec.props === "db-right" ? 122 : 110} cy="120" r="6" fill="#c4a35a" />
        ) : null}
        {spec.props === "ball" ? <circle cx="100" cy="56" r="10" fill="#c4a35a" /> : null}
      </svg>
      <p className="demo-caption">Animated form loop · works offline</p>
    </div>
  );
}
