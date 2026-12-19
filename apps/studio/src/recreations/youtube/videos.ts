export const categories = [
  "All",
  "Design",
  "Music",
  "Gaming",
  "Travel",
  "Science",
  "Coding",
  "Film",
  "Short films",
] as const

// Self-contained editorial artwork for local fixtures; no borrowed images or remote requests.
const motifs = {
  mountain:
    '<circle cx="440" cy="94" r="49" fill="#ffdfae"/><path d="M0 287l135-110 77 36L347 100l192 175 101-62v147H0Z" fill="#605f9c"/><path d="m78 360 185-146 74 54 82-49 221 115v26Z" fill="#172e50"/><path d="m300 144 47-44 62 57-43-11-19 15-16-14Z" fill="#ffe4bf"/>',
  monitor:
    '<g transform="translate(145 28) rotate(-8 184 155)"><rect x="12" y="40" width="380" height="242" rx="18" fill="#20232d"/><rect x="28" y="56" width="348" height="205" rx="9" fill="#203c42"/><path d="M54 88h104m-104 40h158m-158 40h90m-90 40h117" stroke="#e3ddb2" stroke-width="10" stroke-linecap="round"/><rect x="241" y="90" width="99" height="119" rx="10" fill="#ecbd62"/><path d="M176 279v28h64v-28m-105 30h146" stroke="#20232d" stroke-width="14" stroke-linecap="round"/></g>',
  record:
    '<g fill="none" stroke="#d29bd7" opacity=".65"><circle cx="414" cy="178" r="154"/><circle cx="414" cy="178" r="143"/><circle cx="414" cy="178" r="130"/></g><circle cx="414" cy="178" r="117" fill="#18142e"/><g fill="none" stroke="#6f5481"><circle cx="414" cy="178" r="102"/><circle cx="414" cy="178" r="88"/><circle cx="414" cy="178" r="74"/></g><circle cx="414" cy="178" r="45" fill="#f2a454"/><circle cx="414" cy="178" r="7" fill="#251638"/>',
  orbit:
    '<circle cx="415" cy="150" r="109" fill="#d87b59"/><path d="M317 168a99 99 0 0 0 197 0" fill="#ad524c"/><ellipse cx="414" cy="171" rx="221" ry="29" transform="rotate(-18 414 171)" fill="none" stroke="#eec8a0" stroke-width="7"/><g fill="#fff0c5"><circle cx="105" cy="95" r="3"/><circle cx="171" cy="69" r="4"/><circle cx="523" cy="46" r="3"/><circle cx="569" cy="98" r="5"/><circle cx="262" cy="47" r="3"/></g>',
  game: '<path d="M268 104h212c30 0 51 17 61 47l29 83c10 30-24 49-45 29l-47-42H278l-52 42c-24 19-49 0-41-31l20-81c7-29 29-47 63-47Z" fill="#e8dcf7"/><path d="M273 135v58m-29-29h58" stroke="#493263" stroke-width="15" stroke-linecap="round"/><g fill="#9758bd"><circle cx="468" cy="149" r="11"/><circle cx="441" cy="174" r="11"/><circle cx="494" cy="174" r="11"/><circle cx="468" cy="197" r="11"/></g>',
  city: '<circle cx="490" cy="106" r="62" fill="#ef9269"/><path d="M0 249h51V137h58v112h41V203h39v-82h56v128h38V161h81v88h35v-49h48v49h33V146h59v103h54v-81h48v192H0Z" fill="#18304b"/><path d="M0 283h640m-520 18h310m-223 15h300m-403 14h219" stroke="#ec7e76" stroke-width="3" opacity=".7"/>',
  lens: '<g transform="rotate(10 399 170)"><rect x="232" y="87" width="317" height="183" rx="21" fill="#252923"/><rect x="254" y="69" width="104" height="31" rx="10" fill="#353a34"/><circle cx="406" cy="179" r="76" fill="#484842"/><circle cx="406" cy="179" r="60" fill="#161e25"/><circle cx="406" cy="179" r="45" fill="#253c51"/><circle cx="406" cy="179" r="26" fill="#687b8d"/><circle cx="419" cy="165" r="7" fill="#f4deae"/><rect x="473" y="103" width="50" height="19" rx="3" fill="#dcb97a"/></g>',
  poster:
    '<g transform="rotate(-11 428 170)"><rect x="309" y="47" width="244" height="258" rx="8" fill="#fff0d5"/><rect x="331" y="71" width="200" height="170" rx="4" fill="#e77c51"/><circle cx="435" cy="159" r="61" fill="#eebd65"/><path d="m377 207 117-101m-135 69 91-78m-50 125 106-91" stroke="#25334a" stroke-width="10"/><path d="M334 264h124m-124 17h94" stroke="#25334a" stroke-width="5"/></g>',
}

function artwork(label: string, color: string, accent: string, motif: keyof typeof motifs) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="${accent}"/></linearGradient><linearGradient id="shade" x2="0" y2="1"><stop offset=".32" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".67"/></linearGradient><pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="2" r=".55" fill="#fff" opacity=".23"/></pattern></defs><rect width="640" height="360" fill="url(#bg)"/>${motifs[motif]}<rect width="640" height="360" fill="url(#dots)"/><rect width="640" height="360" fill="url(#shade)"/>__FIXTURE_TITLE__</svg>`
  const caption = `<text x="27" y="321" fill="#fff7e5" font-family="system-ui,sans-serif" font-size="${label.length > 13 ? 37 : 46}" font-weight="850" letter-spacing="-1.6">${label}</text>`
  const dataUrl = (title = "") =>
    `data:image/svg+xml,${encodeURIComponent(svg.replace("__FIXTURE_TITLE__", title))}`
  return { image: dataUrl(caption), poster: dataUrl() }
}

export type Video = {
  id: number
  title: string
  channel: string
  category: Exclude<(typeof categories)[number], "All">
  duration: string
  views: string
  age: string
  image: string
  poster: string
  short?: boolean
  subscribed?: boolean
}

export const videos: readonly Video[] = [
  {
    id: 1,
    title: "I took the slow train through the Alps",
    channel: "Field Notes",
    category: "Travel",
    duration: "18:42",
    views: "782K",
    age: "3 days ago",
    ...artwork("THE SLOW ROUTE", "#526eaf", "#d58b8a", "mountain"),
    subscribed: true,
  },
  {
    id: 2,
    title: "The little details that make an interface feel good",
    channel: "Maya Chen",
    category: "Design",
    duration: "12:08",
    views: "146K",
    age: "1 week ago",
    ...artwork("UI DETAILS", "#739c88", "#dbbf78", "monitor"),
    subscribed: true,
  },
  {
    id: 3,
    title: "After Hours: a jazz mix for late-night work",
    channel: "Low Light Radio",
    category: "Music",
    duration: "56:24",
    views: "1.2M",
    age: "2 weeks ago",
    ...artwork("AFTER HOURS", "#42244a", "#a95c9b", "record"),
  },
  {
    id: 4,
    title: "How we know what Saturn's rings are made of",
    channel: "Deep Field",
    category: "Science",
    duration: "21:17",
    views: "311K",
    age: "4 days ago",
    ...artwork("INSIDE THE RINGS", "#222f52", "#7a5a7f", "orbit"),
    subscribed: true,
  },
  {
    id: 5,
    title: "I made a game that only uses two buttons",
    channel: "Small Game Club",
    category: "Gaming",
    duration: "15:04",
    views: "89K",
    age: "6 days ago",
    ...artwork("TWO BUTTONS", "#323364", "#9e60aa", "game"),
  },
  {
    id: 6,
    title: "Tokyo after the rain | A short film",
    channel: "Quiet Frames",
    category: "Film",
    duration: "8:26",
    views: "208K",
    age: "2 weeks ago",
    ...artwork("AFTER THE RAIN", "#384678", "#db766e", "city"),
  },
  {
    id: 7,
    title: "One lens, one afternoon, one roll of film",
    channel: "Devon Shoots",
    category: "Film",
    duration: "10:19",
    views: "57K",
    age: "5 days ago",
    ...artwork("ONE ROLL", "#658473", "#e9ad72", "lens"),
  },
  {
    id: 8,
    title: "Make a tiny local-first dashboard from scratch",
    channel: "Build Log",
    category: "Coding",
    duration: "26:31",
    views: "74K",
    age: "3 days ago",
    ...artwork("LOCAL FIRST", "#6c6f9b", "#93ba9e", "monitor"),
    subscribed: true,
  },
  {
    id: 9,
    title: "This is how designers made posters without computers",
    channel: "Paper Practice",
    category: "Design",
    duration: "13:52",
    views: "237K",
    age: "1 month ago",
    ...artwork("PRINT ONLY", "#d36a49", "#e3ac68", "poster"),
  },
  {
    id: 10,
    title: "A city waking up in 45 seconds",
    channel: "Quiet Frames",
    category: "Short films",
    duration: "0:45",
    views: "35K",
    age: "2 days ago",
    ...artwork("FIRST LIGHT", "#476d80", "#f2a66b", "city"),
    short: true,
  },
  {
    id: 11,
    title: "Four colors, one poster",
    channel: "Paper Practice",
    category: "Short films",
    duration: "0:38",
    views: "62K",
    age: "1 week ago",
    ...artwork("FOUR COLORS", "#9767a0", "#d58f75", "poster"),
    short: true,
  },
  {
    id: 12,
    title: "A few tracks from the listening room",
    channel: "Low Light Radio",
    category: "Music",
    duration: "43:15",
    views: "95K",
    age: "4 weeks ago",
    ...artwork("LISTENING ROOM", "#59589d", "#e19c64", "record"),
  },
]
