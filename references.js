// Citations are local so the reading list works even when the browser is offline.
const references = {
  zones: [
    ["Smithsonian Ocean · The deep sea", "https://ocean.si.edu/ecosystems/deep-sea/deep-sea"],
    ["NOAA · How far does light travel in the ocean?", "https://oceanservice.noaa.gov/facts/light_travel.html"],
  ],
  whale: [
    ["NOAA Fisheries · Humpback whale", "https://www.fisheries.noaa.gov/species/humpback-whale"],
  ],
  turtle: [
    ["NOAA Fisheries · Green turtle", "https://www.fisheries.noaa.gov/species/green-turtle"],
    ["Bjorndal (1980) · Nutrition and grazing behavior of the green turtle · Marine Biology 56, 147–154", "https://scholar.google.com/scholar?q=Bjorndal+1980+nutrition+grazing+green+turtle"],
  ],
  manta: [
    ["NOAA Fisheries · Giant manta ray", "https://www.fisheries.noaa.gov/species/giant-manta-ray"],
    ["Divi et al. (2018) · Manta rays feed using ricochet separation · Science Advances 4, eaat9533", "https://doi.org/10.1126/sciadv.aat9533"],
  ],
  shark: [
    ["Florida Museum · Whale shark", "https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/rhincodon-typus/"],
    ["Motta et al. (2010) · Feeding anatomy, filter-feeding rate and diet of whale sharks · Zoology 113, 199–212", "https://doi.org/10.1016/j.zool.2009.12.001"],
  ],
  light: [
    ["Widder (2010) · Bioluminescence in the ocean · Science 328, 704–708", "https://doi.org/10.1126/science.1174269"],
    ["Martini & Haddock (2017) · Bioluminescence from the surface to the deep sea · Scientific Reports 7, 45750", "https://doi.org/10.1038/srep45750"],
  ],
  gabr: [
    ["Guinness World Records · Deepest scuba dive (male) · Ahmed Gabr, 2014", "https://www.guinnessworldrecords.com/world-records/deepest-scuba-dive-(male)"],
  ],
  red: [
    ["Johnsen (2005) · The red and the black · Integrative and Comparative Biology 45, 234–246", "https://doi.org/10.1093/icb/45.2.234"],
  ],
  barreleye: [
    ["Monterey Bay Aquarium Research Institute · Barreleye", "https://www.mbari.org/animal/barreleye/"],
    ["Robison & Reisenbichler (2008) · Macropinna microstoma and the paradox of its tubular eyes · Copeia 2008, 780–784", "https://doi.org/10.1643/CG-07-082"],
  ],
  vampire: [
    ["Monterey Bay Aquarium Research Institute · Vampire squid", "https://www.mbari.org/animal/vampire-squid/"],
    ["Hoving & Robison (2012) · Vampire squid as detritivores · Proceedings of the Royal Society B 279, 4559–4567", "https://doi.org/10.1098/rspb.2012.1357"],
  ],
  ice: [
    ["DeVries & Wohlschlag (1969) · Freezing resistance in some Antarctic fishes · Science 163, 1073–1075", "https://doi.org/10.1126/science.163.3871.1073"],
    ["Chen, DeVries & Cheng (1997) · Evolution of the antifreeze glycoprotein gene · PNAS 94, 3811–3816", "https://doi.org/10.1073/pnas.94.8.3811"],
  ],
  roughy: [
    ["Australian Fisheries Management Authority · Orange roughy", "https://www.afma.gov.au/species/orange-roughy"],
    ["Andrews et al. (2009) · Lead–radium dating of orange roughy · Canadian Journal of Fisheries and Aquatic Sciences 66, 1130–1140", "https://scholar.google.com/scholar?q=Andrews+2009+lead+radium+dating+orange+roughy"],
  ],
  angler: [
    ["Monterey Bay Aquarium Research Institute · Black seadevil", "https://www.mbari.org/animal/black-seadevil/"],
    ["Hendry et al. (2018) · Luminous bacterial symbionts of deep-sea anglerfishes · mBio 9, e01033-18", "https://doi.org/10.1128/mBio.01033-18"],
  ],
  isopod: [
    ["Aquarium of the Pacific · Giant isopod", "https://www.aquariumofpacific.org/onlinelearningcenter/species/giant_isopod"],
    ["Briones-Fourzán & Lozano-Álvarez (1991) · Biology of Bathynomus giganteus off Yucatán · Journal of Crustacean Biology 11, 375–385", "https://scholar.google.com/scholar?q=Briones+Lozano+Bathynomus+giganteus+1991+Yucatan"],
  ],
  squid: [
    ["Rosa et al. (2017) · Biology and ecology of the colossal squid · Polar Biology 40, 1871–1883", "https://doi.org/10.1007/s00300-017-2104-5"],
  ],
  gulper: [
    ["FishBase · Eurypharynx pelecanoides", "https://www.fishbase.se/summary/Eurypharynx-pelecanoides.html"],
    ["Nielsen, Bertelsen & Jespersen (1989) · The biology of the gulper eel · Steenstrupia 15, 157–170", "https://scholar.google.com/scholar?q=Nielsen+Bertelsen+Jespersen+biology+gulper+eel+1989"],
  ],
  tripod: [
    ["FishBase · Bathypterois grallator", "https://www.fishbase.se/summary/Bathypterois-grallator.html"],
    ["Sulak (1977) · The systematics and biology of Bathypterois · Contributions in Science 295", "https://scholar.google.com/scholar?q=Sulak+1977+systematics+biology+Bathypterois"],
  ],
  pig: [
    ["Monterey Bay Aquarium Research Institute · Sea pig", "https://www.mbari.org/animal/sea-pig/"],
    ["Lauerman et al. (1996) · Distribution and abundance of epibenthic megafauna in the abyssal northeast Pacific · Deep Sea Research I 43, 1075–1103", "https://scholar.google.com/scholar?q=Lauerman+1996+distribution+abundance+megafauna+abyssal+Pacific"],
  ],
  titanic: [
    ["NOAA · RMS Titanic and the protection of the wreck site", "https://www.noaa.gov/gc-international-section/rms-titanic"],
  ],
  johnston: [
    ["Amos (2021) · Survey of USS Johnston off the Philippines · BBC News", "https://www.bbc.com/news/science-environment-56608713"],
    ["Naval History and Heritage Command · Johnston I (DD-557)", "https://www.history.navy.mil/research/histories/ship-histories/danfs/j/johnston-i.html"],
  ],
  snailfish: [
    ["Gerringer et al. (2017) · Pseudoliparis swirei, a hadal snailfish from the Mariana Trench · Zootaxa 4358, 161–177", "https://doi.org/10.11646/zootaxa.4358.1.7"],
  ],
  trieste: [
    ["Naval History and Heritage Command · Bathyscaphe Trieste", "https://www.history.navy.mil/research/histories/ship-histories/danfs/t/trieste.html"],
    ["Piccard & Dietz (1961) · Seven Miles Down · G. P. Putnam’s Sons", "https://search.worldcat.org/search?q=Seven+Miles+Down+Piccard+Dietz"],
  ],
  deep: [
    ["Greenaway et al. (2021) · Revised depth of the Challenger Deep from submersible transects · Deep Sea Research I 178, 103644", "https://doi.org/10.1016/j.dsr.2021.103644"],
  ],
};

references.dumbo = [
  ["Jamieson & Vecchione (2020) · First in situ observation of Cephalopoda at hadal depths · Marine Biology", "https://scholar.google.com/scholar?q=Jamieson+Vecchione+Grimpoteuthis+2020+hadal"],
  ["Monterey Bay Aquarium Research Institute · Dumbo octopus", "https://www.mbari.org/animal/dumbo-octopus/"],
];
references.amphipod = [
  ["Kobayashi et al. (2012) · The hadal amphipod Hirondellea gigas · PLOS ONE 7, e42727", "https://doi.org/10.1371/journal.pone.0042727"],
];
references.red.push(["Monterey Bay Aquarium · Bloody-belly comb jelly", "https://www.montereybayaquarium.org/animals/animals-a-to-z/bloody-belly-comb-jelly"]);
references.light.push(["Monterey Bay Aquarium Research Institute · Atolla jelly", "https://www.mbari.org/animal/atolla-jelly/"]);
