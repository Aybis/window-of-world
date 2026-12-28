/**
 * Typical longest visible side in metres (nose to tail, height, or wingspan,
 * whichever the picture shows), rounded for a comparison beside a 1.1 m child.
 */
const METRES = `
african-elephant 6; bengal-tiger 2.9; komodo-dragon 2.6; sunda-pangolin 1; reticulated-giraffe 5; cheetah 2; red-kangaroo 1.7; star-nosed-mole .19
sumatran-orangutan 1.3; bornean-orangutan 1.3; asian-elephant 5.5; javan-rhinoceros 3.2; giant-panda 1.2; snow-leopard 2.1; proboscis-monkey 1.2; lowland-anoa 1.7
sulawesi-babirusa 1; bactrian-camel 3; red-panda 1; reticulated-python 5; silvery-gibbon .9; lion 2.7; hippopotamus 3.8; eastern-gorilla 1.7; chimpanzee 1
plains-zebra 2.4; black-rhinoceros 3.4; nile-crocodile 4.2; ring-tailed-lemur .95; meerkat .3; okapi 2.3; brown-bear 2.2; grey-wolf 1.7; iberian-lynx 1
european-bison 2.9; european-hedgehog .25; red-fox 1.1; alpine-ibex 1.4; eurasian-otter 1.1; american-bison 3.2; moose 2.8; raccoon .85; north-american-beaver 1
puma 2.1; american-alligator 3.5; gila-monster .5; jaguar 2.2; brown-throated-sloth .6; llama 1.75; capybara 1.2; green-anaconda 5; giant-anteater 2
galapagos-tortoise 1.3; koala .75; platypus .5; tasmanian-devil .85; goodfellows-tree-kangaroo 1.4; polar-bear 2.4
peregrine-falcon .45; poison-dart-frog .04; honeybee .014; emperor-penguin 1.15; hummingbird .09; axolotl .24; monarch-butterfly .1; panther-chameleon .45
maleo .58; bali-myna .25; javan-hawk-eagle .6; indian-peafowl 2; common-ostrich 2.5; greater-flamingo 1.4; white-stork 1.1; atlantic-puffin .27; bald-eagle .9
toco-toucan .6; scarlet-macaw .85; andean-condor 3; electric-eel 2; greater-bird-of-paradise .45; north-island-brown-kiwi .45; southern-cassowary 1.6; adelie-penguin .7
blue-whale 25; great-white-shark 4.5; giant-pacific-octopus 4; manta-ray 6; orca 7; green-sea-turtle 1.1; leafy-seadragon .3; anglerfish .15; weddell-seal 3
humpback-whale 14; bottlenose-dolphin 3; whale-shark 12; leatherback-turtle 1.8; clown-anemonefish .1; indonesian-coelacanth 1.4; walrus 3.2; narwhal 6
barn-owl .35; horseshoe-bat .35; philippine-tarsier .12; fennec-fox .6; aye-aye .9; clouded-leopard 1.7; green-tree-python 1.5; luna-moth .11
chambered-nautilus .2; moon-jellyfish .3
bicycle 1.75; electric-car 4.6; city-bus 12; pinisi 30; ferry 90; submarine 74; hot-air-balloon 25; propeller-plane 8.3; helicopter 12; jet-airliner 63; rocket 70; space-shuttle 37; space-station 109; mars-rover 3
`;
export const SIZE_METRES: Record<string, number> = Object.fromEntries(
  METRES.trim().split(/[;\n]/).map((row) => row.trim().split(" ")).map(([slug, m]) => [slug, Number(m)]),
);

/** Diameter in Earths. */
export const PLANET_EARTHS: Record<string, number> = {
  "the-sun": 109, mercury: 0.38, venus: 0.95, mars: 0.53, jupiter: 11, saturn: 9.1, uranus: 4, neptune: 3.9, pluto: 0.19,
};
