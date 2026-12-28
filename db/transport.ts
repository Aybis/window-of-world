import type { Pair, Row } from "./lessons/types";
import type { SpecimenHotspot } from "./schema";
import type { SeedSpecimen } from "./seed-data";

type Part = [id: string, position: SpecimenHotspot["position"], label: Pair, detail: Pair];
type Page = {
  slug: string;
  chapter: "Land Transport" | "Sea Transport" | "Air Transport" | "Airspace";
  name: string;
  subtitle: string;
  subject: Pair;
  category: Pair;
  color: string;
  description: Pair;
  note: Pair;
  trivia: Pair;
  facts: [Pair, Pair][];
  parts: Part[];
  lesson: Row;
};

const pages: Page[] = [
  {
    slug: "electric-train", chapter: "Land Transport", name: "Electric Train",
    subtitle: "From overhead wire to steel wheel",
    subject: ["Commuter rail", "Kereta komuter (KRL)"], category: ["Rail travel", "Angkutan rel"], color: "#bc4038",
    description: [
      "Look above the carriage. A hinged arm on the roof touches a wire as the train moves. Electricity from the wire powers motors that turn the wheels. The rails guide the train from station to station.",
      "Lihat atap kereta. Lengan berengsel menyentuh kabel saat kereta melaju. Listrik dari kabel mengalir ke motor yang memutar roda. Sepasang rel menuntun kereta dari stasiun ke stasiun.",
    ],
    note: ["A steel wheel deforms very little as it rolls on a steel rail. This saves energy, but the limited grip also means a fast train needs a long distance to stop.", "Roda baja hanya sedikit berubah bentuk saat menggelinding di atas rel baja. Ini menghemat energi, tetapi daya cengkeram yang terbatas membuat kereta cepat perlu jarak jauh untuk berhenti."],
    trivia: ["Some trains turn their motors into generators when braking and feed energy back into the line.", "Saat mengerem, beberapa kereta memakai motornya sebagai generator untuk mengembalikan energi ke jaringan listrik."],
    facts: [
      [["Power", "Energi"], ["Electricity", "Listrik"]],
      [["Track", "Lintasan"], ["Two steel rails", "Dua rel baja"]],
      [["Passengers board at", "Tempat naik"], ["Station platforms", "Peron stasiun"]],
      [["Driver", "Pengemudi"], ["Train driver", "Masinis"]],
    ],
    parts: [
      ["pantograph", [.1, .82, 0], ["Pantograph", "Pantograf"], ["The jointed arm keeps its top bar against the power wire.", "Lengan berengsel menjaga batang atas tetap menyentuh kabel listrik."]],
      ["cab", [1.49, .17, .1], ["Driving cab", "Kabin masinis"], ["The driver watches signals through the windscreen.", "Masinis mengamati sinyal melalui kaca depan."]],
      ["door", [-.7, -.02, .38], ["Sliding doors", "Pintu geser"], ["The leaves slide apart to open a wide path to the platform.", "Kedua daun pintu bergeser agar penumpang mudah keluar ke peron."]],
      ["bogie", [.88, -.48, .27], ["Bogie", "Bogie"], ["This frame carries wheelsets and pivots as the track curves.", "Rangka penopang roda ini bisa berputar mengikuti tikungan rel."]],
    ],
    lesson: {
      e: ["Can you spot the arm that reaches up for electricity? Follow the power down to the wheels.", "Bisakah kamu menemukan lengan penangkap listrik? Telusuri aliran listrik sampai ke roda."],
      q: ["What collects current from the overhead wire?", "Apa yang mengambil arus dari kabel di atas kereta?"],
      a: [["Pantograph", "Pantograf"], ["Bogie", "Bogie"], ["Sliding doors", "Pintu geser"]],
      d: ["Why might a commuter train need more doors than a long-distance train?", "Mengapa kereta komuter perlu lebih banyak pintu daripada kereta jarak jauh?"],
    },
  },
  {
    slug: "city-bus", chapter: "Land Transport", name: "City Bus",
    subtitle: "One ride for dozens of passengers",
    subject: ["Low-floor bus", "Bus berlantai rendah"], category: ["Road travel", "Angkutan jalan"], color: "#167c74",
    description: ["A city bus collects passengers at stops along a route. The driver steers the front wheels around corners. A low floor and wide doors make boarding easier for people with strollers or wheelchairs.", "Bus kota menjemput penumpang di halte sepanjang rutenya. Pengemudi membelokkan roda depan saat berbelok. Lantai rendah dan pintu lebar memudahkan penumpang yang membawa kereta bayi atau menggunakan kursi roda."],
    note: ["On a tight turn, the rear wheels follow a smaller circle than the front wheels. That is why a long bus needs extra room at a corner.", "Saat bus berbelok tajam, roda belakang menempuh lintasan yang lebih dekat ke sisi dalam tikungan daripada roda depan. Itu sebabnya bus panjang memerlukan ruang lebih saat berbelok."],
    trivia: ["Some buses can lower one side at a stop by releasing air from the suspension.", "Sebagian bus dapat merendahkan satu sisi saat di halte dengan melepas udara dari suspensinya."],
    facts: [
      [["Surface", "Lintasan"], ["Road", "Jalan raya"]],
      [["Boarding", "Tempat naik"], ["Bus stop", "Halte"]],
      [["Steering", "Kemudi"], ["Front wheels", "Roda depan"]],
      [["Destination", "Tujuan"], ["Route display", "Papan jurusan"]],
    ],
    parts: [
      ["sign", [1.49, .44, 0], ["Route display", "Papan jurusan"], ["Shows the route number or destination before the doors open.", "Menampilkan nomor rute atau tujuan sebelum pintu terbuka."]],
      ["doors", [.2, -.04, .43], ["Passenger doors", "Pintu penumpang"], ["A wide opening helps passengers get on and off quickly.", "Bukaan lebar membantu penumpang naik dan turun dengan cepat."]],
      ["steering", [.94, -.46, .43], ["Front wheel", "Roda depan"], ["It pivots when the driver turns the steering wheel.", "Arahnya berubah saat pengemudi memutar setir."]],
      ["windows", [-.9, .16, .43], ["Window band", "Deretan jendela"], ["Passengers can watch for their stop through these windows.", "Penumpang bisa melihat halte tujuan dari jendela ini."]],
    ],
    lesson: {
      e: ["You are waiting at a stop. Where would you look to check which bus to take?", "Kamu menunggu di halte. Di mana kamu bisa melihat tujuan bus yang datang?"],
      q: ["What makes it easier to board with a stroller?", "Apa yang memudahkan orang naik bus bersama kereta bayi?"],
      a: [["A low floor", "Lantai rendah"], ["A longer roof", "Atap lebih panjang"], ["Narrow doors", "Pintu sempit"]],
      d: ["Where would you place three stops to connect homes, a school and a market?", "Di mana kamu akan menempatkan tiga halte untuk menghubungkan perumahan, sekolah, dan pasar?"],
    },
  },
  {
    slug: "bicycle", chapter: "Land Transport", name: "Bicycle",
    subtitle: "How a pedal stroke turns a wheel",
    subject: ["Chain drive", "Penggerak rantai"], category: ["Human power", "Tenaga manusia"], color: "#cb5822",
    description: ["Push a pedal and the front chainring turns. Its teeth pull the chain, which turns a smaller sprocket at the rear wheel. The tyre pushes backwards on the road and the road pushes the bicycle forwards.", "Saat kamu mengayuh pedal, gir depan berputar. Giginya menarik rantai yang memutar gir kecil di roda belakang. Ban mendorong jalan ke belakang dan jalan mendorong sepeda ke depan."],
    note: ["With 40 teeth in front and 20 at the back, one turn of the pedals pulls enough chain for two turns of the rear sprocket.", "Jika gir depan punya 40 gigi dan gir belakang 20 gigi, satu putaran pedal menarik cukup rantai untuk memutar gir belakang dua kali."],
    trivia: ["A freewheel lets the rear wheel keep spinning when your feet stop pedalling.", "Mekanisme roda bebas membuat roda belakang tetap berputar saat kakimu berhenti mengayuh."],
    facts: [
      [["Energy", "Energi"], ["Muscles", "Otot"]],
      [["Drive wheel", "Roda penggerak"], ["Rear", "Belakang"]],
      [["Steering", "Kemudi"], ["Handlebars", "Setang"]],
      [["Transmission", "Penerus tenaga"], ["Chain", "Rantai"]],
    ],
    parts: [
      ["pedal", [.12, -.59, .21], ["Pedal", "Pedal"], ["Your foot pushes here to turn the crank.", "Kakimu menekan bagian ini untuk memutar engkol."]],
      ["chain", [-.44, -.25, .12], ["Chain", "Rantai"], ["Linked metal loops carry the pull from one gear to the next.", "Mata rantai logam meneruskan tarikan dari satu gir ke gir lain."]],
      ["handlebar", [.67, .81, .35], ["Handlebars", "Setang"], ["Turning this bar points the front wheel in a new direction.", "Putar setang untuk mengubah arah roda depan."]],
      ["hub", [-.93, -.34, 0], ["Rear hub", "Naf roda belakang"], ["Spokes connect the rotating hub to the rim.", "Jari-jari menghubungkan pusat roda yang berputar dengan pelek."]],
    ],
    lesson: {
      e: ["Trace the loop of chain. Which wheel gets the push from your legs?", "Ikuti jalur rantai. Roda mana yang menerima tenaga dari kakimu?"],
      q: ["If the chain comes off, what stops reaching the rear wheel?", "Jika rantai lepas, apa yang tidak lagi sampai ke roda belakang?"],
      a: [["Pedal power", "Tenaga kayuhan"], ["Air in the tyre", "Udara dalam ban"], ["The rider’s weight", "Berat pengendara"]],
      d: ["What changes if the rear sprocket also has 40 teeth?", "Apa yang berubah jika gir belakang juga memiliki 40 gigi?"],
    },
  },
  {
    slug: "ferry", chapter: "Sea Transport", name: "Car Ferry",
    subtitle: "Where the road meets the water",
    subject: ["Roll-on/roll-off (Ro-Ro)", "Feri penyeberangan (Ro-Ro)"], category: ["Island crossing", "Penyeberangan"], color: "#176aa3",
    description: ["Imagine a bus travelling from Java to Bali. At Ketapang it rolls onto a ferry. The ship carries it across the Bali Strait to Gilimanuk, where it drives onto the road again.", "Bayangkan bus dari Jawa menuju Bali. Di Ketapang, bus naik ke kapal feri melalui pintu rampa. Kapal membawanya melintasi Selat Bali sampai ke Gilimanuk, lalu bus kembali melaju di jalan raya."],
    note: ["As vehicles board, the hull sinks a little deeper. It pushes aside more water until the upward force of the water balances the new total weight.", "Saat kendaraan masuk, lambung kapal terbenam sedikit lebih dalam. Kapal memindahkan lebih banyak air hingga gaya apung mengimbangi berat total yang baru."],
    trivia: ["The name Ro-Ro comes from vehicles rolling on and rolling off the ship.", "Nama Ro-Ro berasal dari istilah roll-on dan roll-off karena kendaraan masuk dan keluar dengan rodanya sendiri."],
    facts: [
      [["Carries", "Muatan"], ["People and vehicles", "Orang dan kendaraan"]],
      [["Stops", "Tempat singgah"], ["Ferry terminals", "Pelabuhan feri"]],
      [["Example", "Contoh"], ["Bali Strait", "Selat Bali"]],
      [["Support", "Penopang"], ["Buoyancy", "Gaya apung"]],
    ],
    parts: [
      ["ramp", [-1.29, .08, .29], ["Ramp", "Pintu rampa"], ["This hinged platform bridges the gap to the pier when lowered.", "Saat diturunkan, bidang berengsel ini menjadi jembatan ke dermaga."]],
      ["deck", [-.75, -.08, .43], ["Vehicle deck", "Geladak kendaraan"], ["Vehicles park on this flat deck during the crossing.", "Kendaraan diparkir di lantai datar ini selama penyeberangan."]],
      ["bridge", [.72, .57, .34], ["Bridge", "Anjungan"], ["The crew steer the ship from this raised room.", "Awak kapal mengemudikan kapal dari ruang tinggi ini."]],
      ["hull", [.49, -.44, .46], ["Hull", "Lambung"], ["The watertight body displaces water as it floats.", "Badan kapal yang kedap air memindahkan air saat mengapung."]],
    ],
    lesson: {
      e: ["Find the folding bridge that lets a whole bus ride a boat.", "Temukan jembatan lipat yang membuat satu bus bisa naik kapal."],
      q: ["What happens when a loaded truck boards a floating ferry?", "Apa yang terjadi saat truk bermuatan naik ke feri yang mengapung?"],
      a: [["It displaces more water", "Lebih banyak air dipindahkan"], ["The hull rises", "Lambung naik"], ["Buoyancy disappears", "Gaya apung hilang"]],
      d: ["How would you model a ferry with foil and coins?", "Bagaimana kamu membuat model feri dengan aluminium foil dan uang logam?"],
    },
  },
  {
    slug: "container-ship", chapter: "Sea Transport", name: "Container Ship",
    subtitle: "One box for three modes of transport",
    subject: ["Intermodal freight", "Angkutan antarmoda"], category: ["Ocean freight", "Angkutan barang"], color: "#ae4c32",
    description: ["A crane lifts a sealed container off a truck and onto a ship. At another port, a second crane places the same box on a train. The goods inside can travel the whole way without being unpacked.", "Derek mengangkat peti kemas tertutup dari truk ke kapal. Di pelabuhan tujuan, derek lain memindahkan peti yang sama ke kereta. Barang di dalamnya bisa menempuh seluruh perjalanan tanpa dibongkar."],
    note: ["Standard corner fittings let cranes grip containers and let locks secure one box to another. Planners consider weight as well as the order in which ports are visited.", "Dudukan standar di sudut peti memudahkan derek mengangkatnya dan pengunci mengikat peti satu sama lain. Perencana muatan memperhitungkan berat serta urutan pelabuhan yang disinggahi."],
    trivia: ["A refrigerated container can carry frozen fish across an ocean.", "Peti kemas berpendingin bisa membawa ikan beku melintasi samudra."],
    facts: [
      [["Load", "Muatan"], ["Containers", "Peti kemas"]],
      [["Transfer", "Pemindahan"], ["Port crane", "Derek pelabuhan"]],
      [["Connections", "Penghubung"], ["Truck and train", "Truk dan kereta"]],
      [["Capacity unit", "Satuan kapasitas"], ["TEU (20-foot equivalent)", "TEU (setara peti 20 kaki)"]],
    ],
    parts: [
      ["stack", [.16, .49, .4], ["Container stack", "Tumpukan peti"], ["Locks at the corners hold boxes together.", "Pengunci di tiap sudut menyatukan peti yang bertumpuk."]],
      ["bow", [1.28, -.2, .19], ["Bow", "Haluan"], ["This tapered front parts the water.", "Ujung depan yang meruncing ini membelah air."]],
      ["stern", [-1.29, -.37, .34], ["Stern", "Buritan"], ["The propeller sits underwater near this end.", "Baling-baling berada di bawah air dekat ujung belakang ini."]],
      ["bridge", [-.96, .63, .38], ["Bridge", "Anjungan"], ["High windows give the crew a view over the cargo.", "Jendela tinggi memberi awak kapal pandangan ke atas tumpukan muatan."]],
    ],
    lesson: {
      e: ["Follow a box of toys from a truck onto a ship and then a train.", "Ikuti peti berisi mainan dari truk ke kapal lalu ke kereta."],
      q: ["Why use standard container fittings?", "Mengapa dudukan peti kemas dibuat seragam?"],
      a: [["Different cranes can lift the same box", "Berbagai derek bisa mengangkat peti yang sama"], ["All cargo weighs the same", "Semua muatan jadi sama berat"], ["Ships need no fuel", "Kapal tak perlu bahan bakar"]],
      d: ["Where would you stack a box that must come off at the first port?", "Di mana kamu akan menaruh peti yang harus turun di pelabuhan pertama?"],
    },
  },
  {
    slug: "sailboat", chapter: "Sea Transport", name: "Sailboat",
    subtitle: "Catching a wind from the side",
    subject: ["Single-masted sloop", "Perahu bertiang satu"], category: ["Wind power", "Tenaga angin"], color: "#007988",
    description: ["Wind flowing past a curved sail can push the boat both forwards and sideways. A deep fin under the hull resists the sideways motion. The sailor adjusts the sails as the wind changes.", "Angin yang mengalir melewati layar melengkung bisa mendorong perahu ke depan sekaligus ke samping. Sirip di bawah lambung menahan gerak menyamping. Pelaut menyesuaikan sudut layar saat angin berubah."],
    note: ["A sailboat cannot sail straight into the wind. It can reach a point upwind by alternating between two angled courses, a manoeuvre called tacking.", "Perahu layar tidak bisa melaju tepat melawan arah angin. Untuk mencapai tujuan di arah datangnya angin, perahu bisa berganti haluan secara zig-zag."],
    trivia: ["A small ribbon on the sail can show how air flows across it.", "Pita kecil pada layar bisa menunjukkan arah aliran udara di permukaannya."],
    facts: [
      [["Energy", "Energi"], ["Wind", "Angin"]],
      [["Sail support", "Penyangga layar"], ["Mast", "Tiang"]],
      [["Steering", "Pengarah"], ["Rudder", "Daun kemudi"]],
      [["Sideways resistance", "Penahan gerak samping"], ["Keel", "Lunas"]],
    ],
    parts: [
      ["main", [-.42, .44, .06], ["Mainsail", "Layar utama"], ["The large sail behind the mast catches the wind.", "Layar besar di belakang tiang menangkap angin."]],
      ["jib", [.48, .25, .04], ["Jib", "Layar depan"], ["The smaller sail stretches from the mast towards the bow.", "Layar kecil terbentang dari tiang ke arah haluan."]],
      ["keel", [0, -.98, 0], ["Keel", "Lunas"], ["This underwater fin resists sideways drift.", "Sirip di dalam air ini menahan perahu agar tidak hanyut ke samping."]],
      ["rudder", [-1.12, -1.08, 0], ["Rudder", "Daun kemudi"], ["Turning this blade deflects water and turns the boat.", "Daun kemudi membelokkan aliran air sehingga perahu berbelok."]],
    ],
    lesson: {
      e: ["Look below the hull. Which two parts reach down into the water?", "Lihat ke bawah lambung. Dua bagian mana yang menjorok ke dalam air?"],
      q: ["Which part limits sideways drift?", "Bagian mana yang mengurangi gerakan menyamping?"],
      a: [["Keel", "Lunas"], ["Mast", "Tiang"], ["Jib", "Layar depan"]],
      d: ["Draw a zigzag course towards the direction the wind comes from.", "Gambarkan lintasan zig-zag menuju arah datangnya angin."],
    },
  },
  {
    slug: "passenger-jet", chapter: "Air Transport", name: "Passenger Jet",
    subtitle: "Wings turn the airflow",
    subject: ["Twin-engine airliner", "Pesawat bermesin ganda"], category: ["Fixed wings", "Sayap tetap"], color: "#2665ad",
    description: ["The engines push air backwards and the jet gains speed along the runway. Air flowing around the wings turns downwards. The wings feel an upward force called lift, which helps the aircraft leave the ground.", "Mesin mendorong udara ke belakang dan pesawat bertambah cepat di landasan. Sayap membelokkan aliran udara ke bawah sehingga timbul gaya ke atas yang disebut gaya angkat. Gaya ini membantu pesawat lepas landas."],
    note: ["In straight, level flight at constant speed, lift balances weight and thrust balances drag. The engines still work even when the aircraft is no longer speeding up.", "Saat pesawat terbang lurus dan mendatar dengan kecepatan tetap, gaya angkat mengimbangi berat dan gaya dorong mengimbangi hambatan udara. Mesin tetap bekerja meski pesawat tidak bertambah cepat."],
    trivia: ["Watch a wing during landing. The panels that extend from the back let the wing produce more lift at lower speeds.", "Saat mendarat, perhatikan panel yang memanjang dari belakang sayap. Panel ini membantu sayap menghasilkan lebih banyak gaya angkat pada kecepatan rendah."],
    facts: [
      [["Takeoff", "Lepas landas"], ["Runway", "Landasan pacu"]],
      [["Lift", "Gaya angkat"], ["Wings", "Sayap"]],
      [["Thrust", "Gaya dorong"], ["Jet engines", "Mesin jet"]],
      [["Main body", "Badan utama"], ["Fuselage", "Fuselase"]],
    ],
    parts: [
      ["wing", [-.49, .03, 1.19], ["Wing", "Sayap"], ["The wing deflects air downwards and generates lift.", "Sayap membelokkan udara ke bawah dan menghasilkan gaya angkat."]],
      ["engine", [.23, -.19, .65], ["Turbofan", "Mesin turbofan"], ["The large fan moves air backwards to produce thrust.", "Kipas besar mengalirkan udara ke belakang untuk menghasilkan gaya dorong."]],
      ["cockpit", [1.25, .09, .1], ["Cockpit", "Kokpit"], ["Pilots monitor the flight and control the aircraft here.", "Pilot memantau penerbangan dan mengendalikan pesawat dari sini."]],
      ["tail", [-1.27, .46, 0], ["Tail fin", "Sirip ekor"], ["The vertical fin helps keep the nose pointing into the airflow.", "Sirip tegak membantu menjaga hidung pesawat menghadap aliran udara."]],
    ],
    lesson: {
      e: ["Spread your arms like wings. Which way does a wing push the air to help a plane rise?", "Rentangkan tangan seperti sayap. Ke arah mana sayap mendorong udara agar pesawat terangkat?"],
      q: ["What balances weight in steady, level flight?", "Apa yang mengimbangi berat saat pesawat terbang mendatar dengan stabil?"],
      a: [["Lift", "Gaya angkat"], ["Drag", "Hambatan udara"], ["Thrust", "Gaya dorong"]],
      d: ["Draw the four forces acting on a cruising jet. Which arrows should match in length?", "Gambar empat gaya pada pesawat yang melaju stabil dan mendatar. Panah mana yang sama panjang?"],
    },
  },
  {
    slug: "helicopter", chapter: "Air Transport", name: "Helicopter",
    subtitle: "Wings that spin above the cabin",
    subject: ["Single main rotor", "Rotor utama tunggal"], category: ["Rotary wings", "Sayap putar"], color: "#b84e20",
    description: ["Each spinning rotor blade acts like a moving wing. The blades drive air down even when the cabin stays still. A helicopter can hover over one spot, which helps rescue crews reach places without a runway.", "Setiap bilah rotor yang berputar bekerja seperti sayap yang bergerak. Bilah mendorong udara ke bawah meski kabin diam. Helikopter bisa melayang di satu titik sehingga tim penyelamat dapat menjangkau tempat tanpa landasan pacu."],
    note: ["Turning the main rotor tends to twist the body the other way. The small tail rotor pushes sideways to counter that twist and helps the pilot turn the nose.", "Putaran rotor utama membuat badan helikopter cenderung berputar ke arah sebaliknya. Rotor ekor mendorong ke samping untuk melawan putaran itu dan membantu pilot mengarahkan hidung helikopter."],
    trivia: ["Some helicopters use two large rotors spinning in opposite directions and have no tail rotor.", "Beberapa helikopter memiliki dua rotor besar yang berputar berlawanan arah sehingga tidak memerlukan rotor ekor."],
    facts: [
      [["Lift", "Gaya angkat"], ["Main rotor", "Rotor utama"]],
      [["Stationary flight", "Terbang di tempat"], ["Hover", "Melayang"]],
      [["Landing gear", "Penopang saat mendarat"], ["Skids", "Kaki pendarat"]],
      [["Example mission", "Contoh tugas"], ["Rescue", "Penyelamatan"]],
    ],
    parts: [
      ["main", [.42, .69, 0], ["Main rotor", "Rotor utama"], ["These spinning blades provide lift.", "Bilah yang berputar ini menghasilkan gaya angkat."]],
      ["tail", [-1.32, .23, .09], ["Tail rotor", "Rotor ekor"], ["Its sideways thrust counters the twisting of the body.", "Dorongan ke samping melawan kecenderungan badan untuk berputar."]],
      ["cabin", [.81, .03, .32], ["Cabin", "Kabin"], ["The curved windows give the crew a broad view.", "Jendela melengkung memberi awak pandangan luas."]],
      ["skids", [.18, -.65, .36], ["Landing skids", "Kaki pendarat"], ["Two rails support the helicopter on the ground.", "Dua batang sejajar menopang helikopter di tanah."]],
    ],
    lesson: {
      e: ["The cabin stays in one spot. Can you find the wings that keep moving?", "Kabin diam di satu titik. Temukan sayap yang terus bergerak."],
      q: ["Which rotor counters twisting on this helicopter?", "Rotor mana yang mencegah badan helikopter ini ikut berputar?"],
      a: [["Tail rotor", "Rotor ekor"], ["Main rotor", "Rotor utama"], ["Neither", "Tidak ada"]],
      d: ["Why would a rescue crew choose a helicopter over a passenger jet?", "Mengapa tim penyelamat memilih helikopter dibandingkan pesawat jet penumpang?"],
    },
  },
  {
    slug: "hot-air-balloon", chapter: "Air Transport", name: "Hot-air Balloon",
    subtitle: "Lift from lighter air",
    subject: ["Buoyant flight", "Terbang dengan gaya apung"], category: ["Lighter than air", "Lebih ringan dari udara"], color: "#b04342",
    description: ["The burner warms the air inside the fabric envelope. Warm air is less dense than the cooler air outside. When the surrounding air pushes up harder than the total weight pulling down, the balloon rises.", "Pembakar memanaskan udara di dalam selubung kain. Udara hangat lebih renggang daripada udara dingin di luar. Balon naik ketika gaya apung dari udara sekitar melebihi berat seluruh balon beserta isinya."],
    note: ["Wind can blow in different directions at different heights. By changing height, a pilot can sometimes find a wind going closer to the desired direction.", "Angin di ketinggian berbeda bisa bertiup ke arah yang berbeda. Dengan mengubah ketinggian, pilot terkadang bisa menemukan angin yang lebih sesuai dengan arah tujuannya."],
    trivia: ["The opening above the burner stays open during flight.", "Lubang di atas pembakar tetap terbuka selama penerbangan."],
    facts: [
      [["Lift", "Gaya angkat"], ["Buoyancy", "Gaya apung"]],
      [["Heat source", "Sumber panas"], ["Burner", "Pembakar"]],
      [["Passengers", "Penumpang"], ["Basket", "Keranjang"]],
      [["Travel direction", "Arah perjalanan"], ["Wind", "Angin"]],
    ],
    parts: [
      ["envelope", [.66, .46, .55], ["Envelope", "Selubung"], ["The fabric holds a large volume of warm air.", "Kain ini menampung udara hangat dalam jumlah besar."]],
      ["vent", [0, 1.42, 0], ["Top vent", "Katup atas"], ["Opening this flap lets warm air escape.", "Saat penutup dibuka, udara hangat keluar."]],
      ["burner", [0, -.74, .1], ["Burner", "Pembakar"], ["A flame heats the air above the basket.", "Nyala api memanaskan udara di atas keranjang."]],
      ["basket", [0, -1.24, .22], ["Basket", "Keranjang"], ["The pilot and passengers stand here.", "Pilot dan penumpang berdiri di sini."]],
    ],
    lesson: {
      e: ["The giant bag is full of air. Find the flame that warms it.", "Kantong raksasa itu penuh udara. Temukan api yang menghangatkannya."],
      q: ["Why can heating the air help the balloon rise?", "Mengapa memanaskan udara membantu balon naik?"],
      a: [["Warm air is less dense", "Udara hangat lebih renggang"], ["The basket shrinks", "Keranjang menyusut"], ["The wind stops", "Angin berhenti"]],
      d: ["How is a balloon in air like a ferry in water?", "Apa persamaan balon di udara dan feri di air?"],
    },
  },
  {
    slug: "controlled-airspace", chapter: "Airspace", name: "Controlled Airspace",
    subtitle: "Boundaries in the sky have height and width",
    subject: ["Control zone (CTR)", "Zona kendali (CTR)"], category: ["Airspace boundaries", "Batas ruang udara"], color: "#127c92",
    description: ["Airspace is a three-dimensional region of sky. In controlled airspace, air traffic controllers provide services according to its classification. The blue cylinder illustrates one example, a control zone that starts at the surface around an airport.", "Ruang udara atau airspace adalah wilayah tiga dimensi di atas permukaan bumi. Di ruang udara terkendali, pemandu memberikan layanan sesuai kelas ruang udara. Tabung biru ini menggambarkan salah satu contohnya, zona kendali yang dimulai dari permukaan di sekitar bandara."],
    note: ["An aircraft may appear inside the circle on a map yet fly above the zone. You need its height as well as its position. The shapes here are simplified illustrations and real boundaries vary.", "Di peta, pesawat bisa tampak berada di dalam lingkaran padahal terbang di atas zona. Kita perlu mengetahui ketinggian sekaligus posisinya. Bentuk pada model ini disederhanakan dan batas sebenarnya bisa berbeda."],
    trivia: ["Some controlled areas begin above the ground, leaving room for another layer of airspace below.", "Sebagian ruang udara terkendali dimulai pada ketinggian tertentu sehingga masih ada lapisan ruang udara lain di bawahnya."],
    facts: [
      [["Dimensions", "Dimensi"], ["Three", "Tiga"]],
      [["Example", "Contoh"], ["Control zone", "Zona kendali"]],
      [["Zone base", "Dasar zona"], ["Surface", "Permukaan bumi"]],
      [["Model", "Model"], ["Not to scale", "Tidak berskala"]],
    ],
    parts: [
      ["ceiling", [-.82, .54, -.75], ["Upper limit", "Batas atas"], ["The blue volume ends at this height.", "Wilayah biru berakhir pada ketinggian ini."]],
      ["edge", [1.13, -.23, 0], ["Lateral boundary", "Batas samping"], ["Seen from above, this side forms the outline of the zone.", "Dilihat dari atas, sisi ini membentuk garis tepi zona."]],
      ["surface", [-.55, -.76, .59], ["Surface", "Permukaan bumi"], ["The illustrated control zone starts here at ground level.", "Zona kendali pada contoh ini dimulai dari tanah."]],
      ["aircraft", [.45, 1.09, .08], ["Aircraft above", "Pesawat di atas zona"], ["This plane is above the blue zone and may be in a different controlled area.", "Pesawat ini berada di atas zona biru dan bisa saja masuk wilayah kendali lain."]],
    ],
    lesson: {
      e: ["Turn the model to look down from above, then look from the side. Is the plane really inside the blue zone?", "Putar model untuk melihat dari atas, lalu dari samping. Apakah pesawat benar-benar berada di dalam zona biru?"],
      q: ["What can a flat dot on a map leave out?", "Informasi apa yang bisa hilang jika pesawat hanya digambar sebagai titik di peta?"],
      a: [["Height", "Ketinggian"], ["East–west position", "Posisi timur–barat"], ["North–south position", "Posisi utara–selatan"]],
      d: ["Use a clear cup as a control zone. Where could a toy plane be over its base but outside the zone?", "Gunakan gelas bening sebagai zona kendali. Di mana posisi pesawat mainan agar berada di atas alas gelas tetapi di luar zona?"],
    },
  },
  {
    slug: "flight-routes", chapter: "Airspace", name: "Flight Routes",
    subtitle: "Two paths cross at different heights",
    subject: ["Waypoints and separation", "Titik navigasi dan separasi"], category: ["Air navigation", "Navigasi udara"], color: "#3762ad",
    description: ["A flight route can connect named positions called waypoints. Look straight down at the blue and orange paths. They seem to cross. Turn the model sideways to see the gap in height between the two flights.", "Rute penerbangan bisa menghubungkan titik-titik bernama yang disebut waypoint. Lihat jalur biru dan jingga tepat dari atas. Keduanya tampak berpotongan. Putar model ke samping untuk melihat selisih ketinggian kedua penerbangan."],
    note: ["Controllers can keep aircraft apart using different heights, different tracks or spacing along the same track. This diagram shows vertical separation only. The distances are illustrative.", "Pemandu dapat memisahkan pesawat dengan membedakan ketinggian, mengatur jalur, atau menjaga jarak di sepanjang jalur yang sama. Diagram ini hanya menunjukkan pemisahan vertikal. Jarak pada gambar sekadar ilustrasi."],
    trivia: ["A waypoint can be a pair of coordinates over open ocean with no landmark in sight.", "Sebuah waypoint bisa berupa sepasang koordinat di atas laut lepas tanpa penanda yang terlihat."],
    facts: [
      [["Route reference", "Acuan rute"], ["Waypoint", "Titik navigasi"]],
      [["Upper path", "Jalur atas"], ["Blue", "Biru"]],
      [["Lower path", "Jalur bawah"], ["Orange", "Jingga"]],
      [["Separation shown", "Pemisahan pada model"], ["Vertical", "Vertikal"]],
    ],
    parts: [
      ["waypoint", [-1.29, .68, 0], ["Waypoint", "Titik navigasi"], ["The blue route starts at this reference point in the model.", "Jalur biru di model dimulai dari titik acuan ini."]],
      ["upper", [.59, .68, 0], ["Upper route", "Jalur atas"], ["The blue aircraft follows the higher path.", "Pesawat biru mengikuti jalur yang lebih tinggi."]],
      ["lower", [0, -.43, .74], ["Lower route", "Jalur bawah"], ["The orange aircraft travels beneath the blue path.", "Pesawat jingga bergerak di bawah jalur biru."]],
      ["gap", [0, .12, 0], ["Vertical separation", "Pemisahan vertikal"], ["The dashed line marks the difference in height where the paths overlap on a map.", "Garis putus-putus menunjukkan beda ketinggian di titik perpotongan pada peta."]],
    ],
    lesson: {
      e: ["Look at the two planes from the side. Which colour flies higher?", "Lihat kedua pesawat dari samping. Pesawat warna apa yang terbang lebih tinggi?"],
      q: ["How are the two paths separated here?", "Apa yang memisahkan kedua jalur pada model ini?"],
      a: [["Different heights", "Ketinggian berbeda"], ["Different departure days", "Hari berangkat berbeda"], ["Different speeds", "Kecepatan berbeda"]],
      d: ["Hold two pencils like these routes. From which angle is the gap hardest to see?", "Pegang dua pensil seperti kedua jalur ini. Dari sudut mana celahnya paling sulit dilihat?"],
    },
  },
  {
    slug: "air-traffic-control", chapter: "Airspace", name: "Air Traffic Control",
    subtitle: "Who decides whose turn it is to land?",
    subject: ["Control tower (ATC)", "Menara pemandu (ATC)"], category: ["Airport traffic", "Lalu lintas bandara"], color: "#385895",
    description: ["One plane is approaching while another waits beside the runway. At a controlled airport, tower controllers coordinate runway use and give takeoff and landing clearances. Pilots steer their own aircraft.", "Satu pesawat mendekat saat pesawat lain menunggu di samping landasan. Di bandara dengan layanan pemanduan, petugas menara mengatur penggunaan landasan serta memberi izin lepas landas dan mendarat. Pilot tetap mengemudikan pesawat."],
    note: ["Different teams coordinate a flight. Tower controllers handle traffic at and near the airport. Approach controllers manage arriving and departing flights, while area controllers look after flights along the route.", "Beberapa tim bekerja sama dalam satu penerbangan. Petugas menara memandu lalu lintas di bandara dan sekitarnya. Pemandu pendekatan menangani penerbangan yang datang dan berangkat, sedangkan pemandu wilayah menangani pesawat di sepanjang rute."],
    trivia: ["AirNav Indonesia provides navigation services in two flight information regions called Jakarta and Ujung Pandang.", "AirNav Indonesia melayani dua wilayah informasi penerbangan atau FIR, yaitu Jakarta dan Ujung Pandang."],
    facts: [
      [["ATC", "ATC"], ["Air traffic control", "Pemanduan lalu lintas udara"]],
      [["Tower", "Menara"], ["Airport traffic", "Lalu lintas bandara"]],
      [["Approach", "Pendekatan"], ["Arrivals and departures", "Kedatangan dan keberangkatan"]],
      [["Area control", "Pemanduan wilayah"], ["En route", "Sepanjang rute"]],
    ],
    parts: [
      ["tower", [-.81, .51, -.52], ["Control tower", "Menara pemandu"], ["The raised glass cabin gives controllers a wide view of the airport.", "Kabin kaca yang tinggi memberi pemandu pandangan luas ke bandara."]],
      ["runway", [.57, -.66, .41], ["Runway", "Landasan pacu"], ["Aircraft use this long strip for takeoff and landing.", "Pesawat memakai jalur panjang ini untuk lepas landas dan mendarat."]],
      ["taxiway", [.16, -.58, -.46], ["Taxiway", "Landasan hubung"], ["This ground path connects other airport areas with the runway.", "Jalur di darat ini menghubungkan area lain di bandara dengan landasan pacu."]],
      ["arrival", [1.02, .68, .4], ["Arriving flight", "Pesawat datang"], ["The crew communicates with the tower as the aircraft comes in to land.", "Awak pesawat berkomunikasi dengan menara saat mendekati landasan untuk mendarat."]],
    ],
    lesson: {
      e: ["Imagine looking through the tower windows. Can you spot a plane in the sky and another on the ground?", "Bayangkan kamu melihat dari jendela menara. Bisakah kamu menemukan satu pesawat di udara dan satu di darat?"],
      q: ["Who gives landing clearance at this airport?", "Siapa yang memberi izin mendarat di bandara ini?"],
      a: [["Tower controller", "Pemandu di menara"], ["Cabin crew", "Awak kabin"], ["Baggage handler", "Petugas bagasi"]],
      d: ["Why do controllers need to share information as a plane moves from one area to the next?", "Mengapa pemandu perlu berbagi informasi saat pesawat berpindah dari satu wilayah ke wilayah lain?"],
    },
  },
];

const markers = ["#008e9e", "#e56927", "#7950b2", "#2371cc"];

export const TRANSPORT_SPECIMENS: SeedSpecimen[] = pages.map((p, index) => ({
  realmSlug: "transportation", slug: p.slug, name: p.name, subtitle: p.subtitle,
  scientificName: p.subject[0], systemCategory: p.category[0], subGroup: p.chapter,
  description: p.description[0], deepNote: p.note[0], funFact: p.trivia[0],
  accentColor: p.color, archetype: "transport", sortOrder: index + 1,
  modelConfig: { primaryColor: p.color, imageUrl: `/worlds/transportation/${p.slug}.webp` },
  facts: p.facts.map(([label, value]) => ({ label: label[0], value: value[0] })),
  hotspots: p.parts.map(([id, position, label, detail], i) => ({
    id, position, label: label[0], detail: detail[0], color: markers[i],
  })),
  traits: p.parts.map(([, , label]) => label[0]),
}));

export const TRANSPORT_ID = Object.fromEntries(pages.map((p) => [p.slug, {
  scientificName: p.subject[1], systemCategory: p.category[1],
  deepNote: p.note[1], funFact: p.trivia[1],
  facts: p.facts.map(([label, value]) => ({ label: label[1], value: value[1] })),
  hotspots: Object.fromEntries(p.parts.map(([id, , label, detail]) => [id, { label: label[1], detail: detail[1] }])),
}]));

export const TRANSPORT_LESSONS = Object.fromEntries(pages.map((p) => [
  p.slug, { ...p.lesson, s: p.description[1] },
]));
