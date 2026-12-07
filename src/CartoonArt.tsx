import type { ReactNode, SVGProps } from "react";

export type CartoonScene =
  | "couple"
  | "cooking"
  | "travel"
  | "snow"
  | "shopping"
  | "juice"
  | "biryani"
  | "speaker"
  | "movie"
  | "trampoline"
  | "camera"
  | "icecream"
  | "carnival";

type Props = SVGProps<SVGSVGElement> & { scene?: CartoonScene; label?: string };

function Character({ x, hair = "#263a59", dress = "#8fb8da", wave = false }: {
  x: number; hair?: string; dress?: string; wave?: boolean
}) {
  return <g className="cartoon-person" transform={`translate(${x} 0)`}>
    <path d="M22 124c0-17 9-27 21-27s21 10 21 27v25H22z" fill={dress} />
    <path d="M29 97l14 12 14-12 8 8-11 13H31l-10-13z" fill="#f7f8fa" />
    <ellipse cx="43" cy="73" rx="23" ry="27" fill="#d99f79" />
    <path d="M20 75c-4-25 8-40 26-40 17 0 25 14 22 35-6-4-10-11-12-19-9 12-22 17-36 17z" fill={hair} />
    <circle cx="35" cy="75" r="2" fill="#243247" /><circle cx="51" cy="75" r="2" fill="#243247" />
    <path d="M37 85q6 5 12 0" fill="none" stroke="#9e6257" strokeLinecap="round" strokeWidth="2" />
    {wave && <path className="cartoon-wave" d="M62 112q17-13 25-2m-21 10q11-8 17-2" fill="none" stroke="#8fb8da" strokeLinecap="round" strokeWidth="4" />}
    <path d="M30 148l-4 17m31-17 4 17" stroke="#354d69" strokeLinecap="round" strokeWidth="6" />
  </g>;
}

export function CartoonArt({ scene = "couple", label, className = "", ...props }: Props) {
  const sceneShapes: Record<CartoonScene, ReactNode> = {
    couple: <><ellipse cx="120" cy="158" rx="94" ry="13" fill="#183554" opacity=".12" /><Character x={58} hair="#493a46" dress="#c8b9e8" wave /><Character x={105} hair="#263a59" dress="#6c94bb" /><g className="cartoon-snack"><path d="M91 125h52l-7 18H98z" fill="#f4c989" /><circle cx="104" cy="128" r="4" fill="#e68161" /><circle cx="116" cy="131" r="4" fill="#d88f50" /><circle cx="128" cy="127" r="4" fill="#7fa878" /></g></>,
    cooking: <><path d="M34 140h74l-10 21H44z" fill="#8fb8da" /><path d="M106 145l22 4" stroke="#526d88" strokeWidth="7" strokeLinecap="round" /><Character x={127} hair="#263a59" dress="#6c94bb" /><circle cx="69" cy="112" r="15" fill="#f6c971" /><path d="M59 112q10-14 20 0" fill="#7fa878" /><path d="M51 94q-6-10 0-17m17 16q-5-10 1-17" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></>,
    travel: <><path d="M24 148h192" stroke="#8fb8da" strokeWidth="3" strokeDasharray="5 7" /><path d="M30 128h78l-8 31H39z" fill="#668cb1" /><path d="M49 128v-9q0-12 17-12t17 12v9" fill="none" stroke="#47698b" strokeWidth="6" /><circle cx="186" cy="55" r="21" fill="#e9f1f7" /><path d="M166 56h40m-20-20v40" stroke="#8fb8da" strokeWidth="2" /><Character x={118} hair="#263a59" dress="#6c94bb" wave /></>,
    snow: <><circle cx="119" cy="92" r="66" fill="#deebf6" stroke="#88a8c7" strokeWidth="5" /><path d="M59 106q57-29 120 0v34q-62 32-120 0z" fill="#b9d1e6" /><path d="M54 147q66-15 130 0v9q-60 17-130 0z" fill="#668cb1" /><circle cx="90" cy="87" r="5" fill="#f7f8fa" /><circle cx="143" cy="72" r="4" fill="#f7f8fa" /><circle cx="122" cy="118" r="5" fill="#f7f8fa" /><path d="M105 98h29l-4 16h-21z" fill="#c8b9e8" /></>,
    shopping: <><path d="M34 105h68l-8 58H42z" fill="#c8b9e8" /><path d="M48 106q1-26 20-26t20 26" fill="none" stroke="#8e7ab3" strokeWidth="5" /><path d="M131 116h68l-8 47h-52z" fill="#8fb8da" /><path d="M146 117q1-22 19-22t19 22" fill="none" stroke="#668cb1" strokeWidth="5" /><path d="M52 133h31m64 0h30" stroke="#f7f8fa" strokeWidth="3" strokeLinecap="round" /></>,
    juice: <><path d="M76 84h88l-10 80H86z" fill="#b5d7ed" stroke="#668cb1" strokeWidth="4" /><path d="M85 120h70l-5 41H91z" fill="#91bd80" /><path d="M140 85l24-42" stroke="#638c65" strokeWidth="7" strokeLinecap="round" /><circle cx="131" cy="111" r="6" fill="#e9f4d0" /><circle cx="109" cy="137" r="6" fill="#e9f4d0" /></>,
    biryani: <><ellipse cx="120" cy="133" rx="83" ry="35" fill="#d7e5ef" /><ellipse cx="120" cy="124" rx="68" ry="29" fill="#f2ca78" /><path d="M69 121q20-27 39 1t43-3q13-9 22 2" fill="none" stroke="#d99b4d" strokeWidth="7" /><circle cx="91" cy="115" r="5" fill="#b86151" /><circle cx="138" cy="127" r="5" fill="#7a9e68" /><path d="M171 67l8-8m-15-6v-8m20 20h8" stroke="#8fb8da" strokeWidth="3" strokeLinecap="round" /></>,
    speaker: <><rect x="76" y="46" width="91" height="112" rx="15" fill="#668cb1" /><rect x="87" y="57" width="69" height="90" rx="10" fill="#284866" /><circle cx="121" cy="91" r="19" fill="#9fc4e1" /><circle cx="121" cy="91" r="8" fill="#526f8d" /><circle cx="121" cy="126" r="12" fill="#8fb8da" /><path className="speaker-wave" d="M179 84q17 15 0 30m8-43q28 27 0 56" fill="none" stroke="#9fc4e1" strokeLinecap="round" strokeWidth="4" /></>,
    movie: <><path d="M60 75h124v82H60z" fill="#668cb1" /><path d="M60 75l17-28h124l-17 28z" fill="#91acc5" /><path d="M87 47l17 28m19-28 17 28m19-28 17 28" stroke="#f7f8fa" strokeWidth="6" /><path d="M108 99l34 17-34 18z" fill="#f7f8fa" /></>,
    trampoline: <><ellipse cx="120" cy="148" rx="84" ry="18" fill="#8fb8da" /><ellipse cx="120" cy="142" rx="61" ry="12" fill="#f7f8fa" /><path className="cartoon-bounce" d="M102 121q18-20 36 0l-6 28h-24z" fill="#c8b9e8" /><circle cx="120" cy="103" r="15" fill="#d99f79" /><path d="M105 103q-1-18 17-18t17 19" fill="#263a59" /></>,
    camera: <><path d="M56 84h128v77H56z" rx="12" fill="#668cb1" /><path d="M83 84l11-19h39l12 19" fill="#8fb8da" /><circle cx="120" cy="123" r="28" fill="#dceaf5" /><circle cx="120" cy="123" r="18" fill="#355373" /><circle cx="165" cy="99" r="5" fill="#f7f8fa" /></>,
    icecream: <><path d="M82 88h76l-38 78z" fill="#d9a876" /><path d="M75 91a22 22 0 0 1 43-7 24 24 0 0 1 44 8" fill="#c8b9e8" /><circle cx="100" cy="80" r="17" fill="#f1c9d5" /><circle cx="137" cy="76" r="19" fill="#8fb8da" /><path d="M95 101l46 44" stroke="#f7f8fa" strokeWidth="3" opacity=".8" /></>,
    carnival: <><circle cx="121" cy="103" r="57" fill="none" stroke="#8fb8da" strokeWidth="6" /><circle cx="121" cy="103" r="7" fill="#c8b9e8" /><path d="M121 46v114m-57-57h114M80 62l82 82m0-82-82 82" stroke="#668cb1" strokeWidth="3" /><path d="M79 158h84" stroke="#526d88" strokeWidth="6" strokeLinecap="round" /><path d="M100 104v18m18-18v18m18-18v18" stroke="#d99f79" strokeWidth="5" strokeLinecap="round" /></>
  };

  return <svg
    viewBox="0 0 240 190"
    className={`cartoon-art cartoon-${scene} ${className}`.trim()}
    role={label ? "img" : "presentation"}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    {...props}
  >
    <rect x="4" y="4" width="232" height="182" rx="31" fill="#eaf2f8" />
    <circle className="cartoon-sparkle sparkle-one" cx="30" cy="34" r="4" fill="#fff" />
    <path className="cartoon-sparkle sparkle-two" d="M204 28v13m-6-6h13" stroke="#fff" strokeLinecap="round" strokeWidth="3" />
    {sceneShapes[scene]}
  </svg>;
}
