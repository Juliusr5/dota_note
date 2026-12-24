/* Pengetahuan draft, ditulis tangan. Satu baris per hero:
   key | posisi | tag | build inti berurutan | lemah lawan (hero) | cocok bareng (hero)
   Arti tag dan singkatan item ada di bawah. Cek dengan: node tools/check.js */
window.KB = {};
KB.alias = {
  treads:'power_treads', phase:'phase_boots', arcane:'arcane_boots', tranq:'tranquil_boots', bot:'travel_boots',
  bkb:'black_king_bar', bf:'bfury', desol:'desolator', bfly:'butterfly', mkb:'monkey_king_bar', daed:'greater_crit',
  abyss:'abyssal_blade', silver:'silver_edge', sb:'invis_sword', mjol:'mjollnir', mael:'maelstrom',
  sny:'sange_and_yasha', kns:'kaya_and_sange', ynk:'yasha_and_kaya', diff:'diffusal_blade', dispr:'disperser',
  rad:'radiance', ac:'assault', shiva:'shivas_guard', hex:'sheepstick', bt:'bloodthorn', linken:'sphere',
  lotus:'lotus_orb', pike:'hurricane_pike', dl:'dragon_lance', force:'force_staff', glim:'glimmer_cape',
  eul:'cyclone', ww:'wind_waker', aether:'aether_lens', aghs:'ultimate_scepter', shard:'aghanims_shard',
  refr:'refresher', octa:'octarine_core', eblade:'ethereal_blade', witch:'witch_blade', parasma:'devastator',
  khanda:'angels_demise', phyl:'phylactery', vessel:'spirit_vessel', crim:'crimson_guard', greaves:'guardian_greaves',
  mek:'mekansm', halb:'heavens_halberd', solar:'solar_crest', vlad:'vladmir', bm:'blade_mail', vang:'vanguard',
  shroud:'eternal_shroud', bs:'bloodstone', atos:'rod_of_atos', gleip:'gungir', null:'nullifier', aeon:'aeon_disk',
  cadu:'caduceus', crella:'crellas_crozier', echo:'echo_sabre', mom:'mask_of_madness', midas:'hand_of_midas',
  moon:'moon_shard', bearing:'boots_of_bearing', drum:'ancient_janggo', mslay:'mage_slayer', locket:'holy_locket',
  meteor:'meteor_hammer', veil:'veil_of_discord', hydra:'hydras_breath', saba:'berserkers_sabatons',
  ristul:'ristuls_devotion', overlord:'helm_of_the_overlord', sentry:'ward_sentry'
};
/* TAG
 ph mg pu  damage utama fisik / magic / pure     R right-click core   C caster core   T frontliner
 inv invis   ill ilusi   sum summon/pet   eva evasion/bikin miss   heal regen/lifesteal/heal besar
 pas bergantung pasif   mob lincah   slow tanpa escape   sq tipis   buff buff yang bisa di-dispel   mana boros mana
 sil silence   lock disable keras   root   hex   bkb disable tembus BKB   tgt spell kunci single-target   chan ulti channeling
 aoe bersihin wave/ilusi   burst   dot   shred damage %HP   rng jarak jauh   mb bakar mana   brk break   disp dispel
 dis disarm/ganggu serangan   det reveal   ah anti-heal   arm kurangi armor
 sav penyelamat   init pembuka   tf ulti teamfight   push   glob   late   early */
KB.lines = `
antimage|1|ph R mob mb late sq|treads bf manta abyss bfly skadi|meepo legion_commander bloodseeker phantom_assassin troll_warlord slardar|magnataur dark_seer tidehunter
axe|3|pu T init lock bkb tgt early pas|phase vang blink bm bkb crim|venomancer necrolyte ursa winter_wyvern lich viper|dark_seer oracle crystal_maiden
bane|5,4|pu lock bkb tgt chan sq slow|tranq glim force aether aghs|phantom_lancer naga_siren rubick silencer chaos_knight|mirana luna sniper
bloodseeker|1,2|ph R sil tgt det early heal|phase mael bkb sny mjol bfly|life_stealer phantom_lancer omniknight abaddon lion oracle|spirit_breaker zuus spectre
crystal_maiden|5|mg lock root chan aoe sq slow|tranq glim force bkb aghs|clinkz spirit_breaker nyx_assassin silencer pudge|juggernaut ursa slark
drow_ranger|1|ph R sil rng push sq slow late|treads dl manta bkb bfly daed|phantom_assassin spectre phantom_lancer spirit_breaker storm_spirit axe|visage vengefulspirit beastmaster
earthshaker|4,3|mg init lock aoe tf burst mana|arcane blink force aghs refr|rubick silencer juggernaut life_stealer nyx_assassin|magnataur enigma naga_siren dark_seer
juggernaut|1|ph R heal aoe early pas|phase mael manta bkb bfly abyss|winter_wyvern axe razor tidehunter troll_warlord ancient_apparition|crystal_maiden shadow_demon dazzle
mirana|4,5|mg mob lock inv rng|phase vessel glim force lotus|silencer night_stalker spirit_breaker bloodseeker|bane shadow_demon luna
morphling|1|ph R mob burst late mana|treads manta eblade bkb skadi bfly|ancient_apparition slardar shadow_demon doom_bringer lion|earthshaker wisp tiny
nevermore|2,1|ph R aoe burst arm sq slow|treads dl bkb pike bfly daed|templar_assassin puck spirit_breaker viper huskar|magnataur vengefulspirit tidehunter
phantom_lancer|1|ph R ill mob mb late|treads diff manta skadi bfly heart|earthshaker leshrac ember_spirit legion_commander axe sven|keeper_of_the_light crystal_maiden dazzle
puck|2,3|mg C mob sil lock init tf|arcane witch blink aghs hex octa|silencer templar_assassin doom_bringer night_stalker lion|faceless_void luna magnataur
pudge|4,3|mg T lock bkb tgt shred heal slow init|phase blink force shroud aghs|life_stealer juggernaut ursa slark viper|shadow_demon bane vengefulspirit
razor|1,3,2|ph R T dis tgt pas slow|phase sny bkb aghs satanic skadi|morphling pugna sniper arc_warden|dark_seer dazzle centaur
sand_king|3,4|mg init lock aoe tf inv dot|arcane blink force aghs shiva|slardar rubick silencer templar_assassin life_stealer|dark_seer enigma magnataur
storm_spirit|2|mg C mob lock mana init|treads orchid kns bkb hex shiva|antimage nyx_assassin doom_bringer silencer lion skywrath_mage|spirit_breaker vengefulspirit keeper_of_the_light
sven|1|ph R T lock aoe burst buff slow late|treads mom blink bkb echo daed|oracle shadow_demon venomancer windrunner life_stealer|magnataur wisp crystal_maiden
tiny|2,4,1|ph mg R lock burst init aoe slow|phase blink echo bkb daed|shredder juggernaut life_stealer phantom_lancer viper|wisp centaur vengefulspirit
vengefulspirit|5,4|ph lock bkb tgt arm sav sq|tranq solar force aghs lotus|bristleback naga_siren phantom_lancer huskar|drow_ranger luna templar_assassin
windrunner|2,4,3|ph R mob lock eva tgt rng|phase mael bkb blink daed mkb|phantom_lancer spectre bristleback legion_commander night_stalker|shadow_shaman magnataur beastmaster
zuus|2,4|mg C glob burst rng det slow sq mana|arcane aether kaya aghs refr octa|antimage nyx_assassin spirit_breaker pugna huskar|spectre spirit_breaker bloodseeker
kunkka|2,3,4|ph mg T lock tf aoe init|phase blink bkb aghs daed|juggernaut slark life_stealer weaver puck|tidehunter magnataur faceless_void
lina|2,1,4|mg C burst aoe lock rng sq slow|treads mael pike bkb daed satanic|spirit_breaker nyx_assassin pugna phantom_lancer storm_spirit|shadow_demon spirit_breaker faceless_void
lion|4,5|mg lock hex burst mb tgt sq slow|tranq blink aether glim aghs|nyx_assassin antimage phantom_lancer huskar oracle|spirit_breaker mirana shadow_demon
shadow_shaman|5,4|mg lock hex push sum tgt sq slow|tranq aether blink aghs refr|sven earthshaker axe slark ember_spirit|drow_ranger enigma juggernaut
slardar|3,1|ph T R lock init arm det bkb tgt early|phase blink bkb aghs ac|phantom_lancer razor naga_siren abaddon|templar_assassin phantom_assassin vengefulspirit
tidehunter|3|mg T init lock tf arm pas slow|phase vlad blink shiva refr greaves|rubick silencer viper slark life_stealer|faceless_void enigma luna
witch_doctor|5,4|pu mg lock chan heal burst sq slow|tranq glim aghs force bkb|phantom_lancer earthshaker silencer spirit_breaker|faceless_void axe magnataur
lich|5,4|mg burst aoe lock chan sq slow buff|tranq glim force aghs refr|silencer juggernaut life_stealer rubick|magnataur tidehunter warlock
riki|4,1|ph R inv mob sil pas early|treads diff manta aghs abyss|slardar bounty_hunter bloodseeker zuus gyrocopter|spectre silencer phantom_assassin
enigma|3,4|pu lock bkb tf init sum chan push|arcane blink bkb aghs refr|rubick silencer pugna juggernaut life_stealer enchantress|magnataur dark_seer tidehunter
tinker|2|mg C aoe rng eva mana push sq|arcane blink kaya shiva hex eblade|spirit_breaker clinkz storm_spirit nyx_assassin antimage|keeper_of_the_light magnataur tidehunter
sniper|2,1|ph R rng sq slow late|treads dl mael pike bkb daed|spirit_breaker phantom_assassin storm_spirit spectre slardar clinkz|tidehunter shadow_shaman omniknight
necrolyte|2,3|mg C T heal shred slow burst dot|treads rad shiva bkb aghs heart|ancient_apparition antimage nyx_assassin pugna doom_bringer|spectre axe tidehunter
warlock|5|mg tf sum heal bkb lock aoe slow|tranq glim holy_locket aghs refr|rubick silencer antimage lion earthshaker|faceless_void magnataur lich
beastmaster|3|ph sum lock bkb tgt push init early|phase overlord blink bkb aghs|earthshaker axe sven legion_commander lycan|drow_ranger luna lycan
queenofpain|2|mg C mob burst aoe|treads orchid kaya bkb aghs shiva|antimage storm_spirit nyx_assassin silencer doom_bringer pugna|spirit_breaker shadow_demon magnataur
venomancer|4,3,5|mg dot aoe tf push sum sq slow|arcane vessel force aghs shiva|abaddon life_stealer omniknight juggernaut oracle|spectre viper necrolyte
faceless_void|1,3|ph R mob lock bkb tf init late pas|treads mael bkb mjol daed satanic|vengefulspirit rubick ancient_apparition bloodseeker disruptor dazzle|invoker witch_doctor skywrath_mage crystal_maiden
skeleton_king|1,3|ph R T lock pas heal slow|phase armlet rad blink bkb ac|antimage phantom_lancer ancient_apparition doom_bringer invoker|lich magnataur vengefulspirit
death_prophet|2,3|mg C push sil heal T buff|phase kns shroud bkb shiva|ancient_apparition antimage viper drow_ranger life_stealer|shadow_shaman beastmaster dazzle
phantom_assassin|1|ph R mob eva burst pas sq late|phase bf bkb desol basher satanic|razor axe legion_commander troll_warlord doom_bringer bristleback|magnataur slardar shadow_demon
pugna|2,5,4|mg C burst push aoe tgt sq slow chan|tranq aether glim aghs dagon|clinkz spirit_breaker phantom_assassin juggernaut night_stalker|shadow_demon shadow_shaman death_prophet
templar_assassin|2,1|ph R burst arm early buff|treads dl desol blink bkb daed|viper venomancer alchemist huskar razor jakiro|vengefulspirit magnataur slardar
viper|2,3,1|mg R T dot brk tgt early slow|treads dl witch pike bkb aghs|antimage sniper zuus phantom_lancer|venomancer huskar slardar
luna|1|ph R aoe push sq late slow|treads mom manta pike bkb bfly|phantom_assassin spectre spirit_breaker storm_spirit weaver|vengefulspirit beastmaster magnataur
dragon_knight|2,3,1|ph R T lock push slow tgt|treads mael blink bkb sny daed|viper necrolyte ancient_apparition silencer life_stealer|shadow_shaman jakiro magnataur
dazzle|5,4|mg sav heal tgt arm sq slow|arcane mek glim force greaves|axe ancient_apparition nyx_assassin bane|huskar juggernaut skeleton_king
rattletrap|3,4|mg lock init bkb glob mb T early|phase drum force blink shiva|juggernaut life_stealer puck phantom_lancer weaver|sniper invoker zuus
leshrac|2,4|mg C aoe push lock mana slow|arcane kaya bs bkb eul shiva|antimage nyx_assassin pugna spirit_breaker clinkz|shadow_shaman spirit_breaker faceless_void
furion|4,3,1|ph glob push sum mob root sq|phase mael gleip bkb hex|spirit_breaker storm_spirit axe bounty_hunter clinkz|spectre clinkz shadow_shaman
life_stealer|1|ph R shred heal root slow T|phase armlet sny desol basher satanic|ancient_apparition windrunner viper phantom_lancer doom_bringer razor|spirit_breaker centaur batrider
dark_seer|3|mg aoe ill init tf mob|arcane vang blink greaves aghs shiva|sven chaos_knight silencer earthshaker rubick|enigma magnataur sven
clinkz|1,2,4|ph R inv push sum sq burst|treads diff desol bkb daed|bounty_hunter slardar spirit_breaker axe zuus phantom_assassin|shadow_demon furion bounty_hunter
omniknight|5,3|pu sav heal disp buff tgt T slow|arcane mek greaves force aghs|ancient_apparition shadow_demon oracle nyx_assassin|sven ursa huskar faceless_void
enchantress|4,5,3|pu heal rng sum dis tgt pas early|tranq dl pike vessel aghs|axe legion_commander phantom_assassin bristleback doom_bringer|chen beastmaster drow_ranger
huskar|2,1,3|mg R T heal shred pas early|treads armlet sny bkb satanic halb|ancient_apparition axe viper necrolyte razor doom_bringer|dazzle omniknight oracle
night_stalker|3,2|ph T sil mob early tgt|phase echo blink bkb aghs ac|troll_warlord phantom_lancer keeper_of_the_light life_stealer|bloodseeker slardar spirit_breaker
broodmother|2,3|ph R sum push mob early|treads orchid manta bkb ac|earthshaker axe sven legion_commander leshrac shredder|lycan beastmaster vengefulspirit
bounty_hunter|4|ph inv det early mob tgt|phase vessel solar force lotus|slardar bristleback spirit_breaker phantom_lancer|clinkz slardar templar_assassin
weaver|1,4|ph R mob inv sq early|treads mael manta linken daed bfly|slardar bloodseeker doom_bringer phantom_lancer spirit_breaker shadow_shaman|vengefulspirit slardar beastmaster
jakiro|5,4|mg aoe push lock dot slow|arcane glim force cadu aghs|life_stealer juggernaut silencer rubick|faceless_void shadow_shaman mars
batrider|3,2|mg init bkb tgt mob dot brk early|phase blink bkb force aghs|huskar life_stealer abaddon juggernaut oracle|life_stealer sven centaur
chen|5,4|pu sum heal sav push early glob|arcane mek greaves force aghs|axe earthshaker legion_commander bristleback ancient_apparition|enchantress drow_ranger luna
spectre|1|pu R T ill glob late pas|phase rad manta bkb skadi heart|silencer legion_commander viper antimage life_stealer|zuus spirit_breaker furion
ancient_apparition|5,4|mg ah glob rng lock burst sq slow|tranq glim force aghs|spirit_breaker nyx_assassin|axe zuus faceless_void
doom_bringer|3,4|pu T sil bkb tgt brk early slow|phase blink bkb shiva aghs octa|oracle phantom_lancer naga_siren|bloodseeker lion shadow_shaman
ursa|1,3|ph R T burst early pas slow shred|phase diff blink bkb basher satanic|venomancer razor windrunner viper winter_wyvern lich|crystal_maiden wisp omniknight
spirit_breaker|4,3|ph glob init lock bkb tgt early pas T|phase drum force blink aghs|juggernaut life_stealer slark tusk legion_commander shadow_shaman|bloodseeker sniper life_stealer
gyrocopter|1,4|ph mg R aoe lock burst|treads mael bkb sny bfly satanic|spirit_breaker storm_spirit bristleback tidehunter|crystal_maiden wisp keeper_of_the_light
alchemist|2,1,3|ph R T heal arm lock early pas|phase rad mek bkb ac abyss|ancient_apparition viper razor slardar ursa|crystal_maiden chen keeper_of_the_light
invoker|2|mg C glob aoe lock burst mana sum sq|treads witch midas aghs bkb hex|spirit_breaker nyx_assassin antimage storm_spirit silencer clinkz|faceless_void rattletrap tidehunter
silencer|5,4,2|mg sil glob dot rng tf|tranq glim force aghs refr|life_stealer nyx_assassin huskar abaddon legion_commander|zuus spectre faceless_void
obsidian_destroyer|2|pu C R mb mana lock tf rng|treads witch pike bkb hex aghs|antimage nyx_assassin phantom_lancer spirit_breaker storm_spirit silencer|disruptor shadow_demon crystal_maiden
lycan|3,1|ph R sum push early T|phase overlord vlad bkb ac|axe earthshaker winter_wyvern legion_commander sven|beastmaster shadow_shaman broodmother
brewmaster|3|ph T eva aoe tf lock disp|phase drum blink aghs refr|silencer phantom_lancer juggernaut doom_bringer viper|dark_seer magnataur vengefulspirit
shadow_demon|5,4|mg sav disp brk tgt lock|tranq glim aether aghs force|phantom_lancer naga_siren chaos_knight silencer|luna mirana nevermore
lone_druid|2,3,1|ph R sum push root early T|phase mael diff bkb ac basher|shredder slardar ursa axe troll_warlord|treant shadow_shaman wisp
chaos_knight|1,3|ph R ill lock tgt push arm slow heal|treads armlet manta bkb heart skadi|earthshaker leshrac ember_spirit winter_wyvern sven ancient_apparition|keeper_of_the_light wisp dark_seer
meepo|2,1|ph R sum mob root early|treads diff blink bkb skadi hex|earthshaker winter_wyvern leshrac sven lich elder_titan|crystal_maiden keeper_of_the_light omniknight
treant|5,4|ph sav heal inv root tf push|tranq mek vessel aghs refr|shredder beastmaster furion batrider silencer|furion lone_druid luna
ogre_magi|5,4,3|mg lock burst buff tgt T slow|tranq glim solar force aghs|ancient_apparition silencer life_stealer necrolyte viper|ursa sven troll_warlord
undying|5,4|mg heal early sum aoe T slow|tranq vessel glim force pipe|sniper drow_ranger ember_spirit clinkz ancient_apparition|ursa slark huskar
rubick|4,5|mg lock sav tgt sq slow rng|arcane aether blink glim aghs|spirit_breaker bounty_hunter nyx_assassin clinkz|tidehunter spirit_breaker luna
disruptor|5,4|mg sil lock tf tgt sq slow|tranq glim force aether aghs|juggernaut spirit_breaker life_stealer nyx_assassin|obsidian_destroyer faceless_void mirana
nyx_assassin|4|mg inv lock mb burst init brk|arcane blink dagon aghs force|slardar bounty_hunter bristleback life_stealer|zuus invoker spectre
naga_siren|1|ph R ill push late root tf arm|treads diff manta orchid bfly heart|earthshaker leshrac ember_spirit sven axe legion_commander|enigma earthshaker keeper_of_the_light
keeper_of_the_light|4,5,2|mg aoe rng push eva sq slow|tranq glim aether force aghs|spirit_breaker storm_spirit nyx_assassin antimage clinkz|phantom_lancer storm_spirit chaos_knight
wisp|5,4|mg sav glob heal sq buff|mek glim greaves locket aghs|ancient_apparition nyx_assassin axe spirit_breaker silencer|gyrocopter tiny sven
visage|3,4,2|ph sum push lock burst sq slow|phase solar ac aghs bkb|earthshaker axe legion_commander bristleback ember_spirit|drow_ranger vengefulspirit beastmaster
slark|1|ph R mob heal pas disp early inv late|phase diff sny bkb aghs skadi|axe bloodseeker doom_bringer viper legion_commander lion|crystal_maiden undying magnataur
medusa|1,2|ph R T aoe late slow mana tf|treads manta bkb skadi bfly satanic|antimage phantom_lancer nyx_assassin lion obsidian_destroyer|crystal_maiden keeper_of_the_light magnataur
troll_warlord|1|ph R lock dis pas slow late|phase mom sny bkb bfly satanic|razor windrunner axe winter_wyvern lich venomancer|ogre_magi abaddon magnataur
centaur|3|mg T init lock glob early slow|phase vang blink pipe aghs heart|necrolyte ursa life_stealer viper ancient_apparition|tiny life_stealer luna
magnataur|3,4|ph init bkb tf lock buff aoe|phase blink echo force refr|rubick silencer juggernaut nyx_assassin puck|sven phantom_assassin juggernaut
shredder|3,2|pu T mob aoe heal shred mana pas|arcane vang kaya bs shiva lotus|silencer antimage ancient_apparition doom_bringer viper life_stealer|crystal_maiden keeper_of_the_light dazzle
bristleback|3,1|ph T R heal pas arm slow|phase vang aghs kns bkb ac|viper necrolyte slardar axe ancient_apparition ursa|dazzle vengefulspirit undying
tusk|4|ph lock init sav early burst|phase vessel solar blink force|juggernaut phantom_lancer weaver abaddon|sniper drow_ranger faceless_void
skywrath_mage|4,5,2|mg burst sil rng tgt sq slow|tranq atos glim aether aghs|antimage nyx_assassin juggernaut spirit_breaker huskar|faceless_void storm_spirit bloodseeker
abaddon|5,3|mg sav heal disp T buff|phase solar vessel greaves aghs|ancient_apparition axe shadow_demon doom_bringer invoker|troll_warlord sven luna
elder_titan|4,5,3|mg lock arm aoe tf brk init|phase force cadu aghs|juggernaut life_stealer silencer rubick|phantom_assassin templar_assassin drow_ranger
legion_commander|3|ph T init bkb tgt lock disp early dis|phase bm blink bkb aghs|abaddon oracle dazzle omniknight winter_wyvern troll_warlord|skywrath_mage zuus bloodseeker
techies|4,5|mg aoe burst root inv rng sq slow dis|arcane aether force glim aghs|slardar zuus bounty_hunter spirit_breaker|treant crystal_maiden tidehunter
ember_spirit|2|mg C mob aoe root burst|phase mael bkb shiva gleip octa|bloodseeker silencer legion_commander doom_bringer templar_assassin lion|magnataur grimstroke wisp
earth_spirit|4|mg mob sil lock init early|phase vessel force lotus aghs|silencer life_stealer slark juggernaut|spirit_breaker storm_spirit snapfire
abyssal_underlord|3|ph T aoe root dot sav push slow|phase vang greaves pipe lotus|necrolyte life_stealer sniper ursa viper|drow_ranger earthshaker crystal_maiden
terrorblade|1|ph R ill push late rng sq|treads dl manta skadi bfly satanic|axe earthshaker ember_spirit legion_commander sven phantom_assassin|vengefulspirit shadow_demon keeper_of_the_light
phoenix|4,3,5|mg tf dot heal aoe shred lock|tranq vessel shiva glim refr|ursa troll_warlord clinkz drow_ranger gyrocopter|tidehunter enigma mars
oracle|5|mg sav heal disp root burst sq slow|tranq glim aether force aghs|axe ancient_apparition nyx_assassin silencer|huskar sven chaos_knight
winter_wyvern|5,4|mg tf bkb sav heal shred tgt sq|tranq glim force aghs refr|shredder nyx_assassin silencer zuus|ursa sven sniper
arc_warden|2,1|ph R push late sum sq slow|treads midas mjol manta hex bkb|spirit_breaker storm_spirit clinkz phantom_assassin nyx_assassin|omniknight tidehunter shadow_shaman
monkey_king|1,2,4|ph R mob heal burst lock|phase echo desol bkb daed abyss|axe phantom_lancer razor viper batrider bristleback|magnataur undying faceless_void
dark_willow|4|mg root lock burst sq mob tf|tranq glim atos eul aghs|spirit_breaker silencer juggernaut life_stealer|faceless_void ursa bloodseeker
pangolier|3,2,4|ph mob lock bkb disp init dis arm|arcane diff blink bkb shiva|bloodseeker silencer doom_bringer slardar troll_warlord|skywrath_mage crystal_maiden faceless_void
grimstroke|4,5|mg sil lock tgt burst sav sq slow|tranq aether glim aghs|juggernaut life_stealer phantom_lancer silencer nyx_assassin|lion ember_spirit doom_bringer
hoodwink|4,5|mg ph lock root burst brk rng inv mob sq|phase mael gleip aghs|spirit_breaker clinkz slardar phantom_assassin|faceless_void mars magnataur
void_spirit|2|mg C mob burst aoe root sil|phase kaya bkb aghs ynk octa|silencer bloodseeker doom_bringer puck legion_commander|spirit_breaker magnataur mirana
snapfire|4,5|mg aoe burst lock rng sav slow|arcane blink force aghs refr|spirit_breaker juggernaut life_stealer slark|mars legion_commander faceless_void
mars|3|ph T init lock tf bkb pas early|phase blink bkb aghs refr|juggernaut slark shredder life_stealer dark_seer monkey_king|phoenix snapfire jakiro
ringmaster|4,5|mg sav lock eva shred det sq slow|tranq glim aether force aghs|silencer spirit_breaker clinkz nyx_assassin|legion_commander faceless_void ursa
dawnbreaker|3,4|ph T glob heal lock sav aoe init slow|phase echo solar bkb aghs|ancient_apparition ursa viper slark troll_warlord|spectre spirit_breaker phantom_assassin
marci|4,3|ph lock mob sav init burst early disp|phase solar blink bkb vlad|lion shadow_shaman winter_wyvern viper troll_warlord|tiny slark ursa
primal_beast|3,2,4|mg T init lock bkb tgt aoe chan slow|phase vang blink bkb kaya|life_stealer juggernaut ursa slark viper necrolyte|dark_seer omniknight lich
muerta|1,2|mg R rng burst lock buff sq slow late|treads mael pike bkb gleip daed|phantom_assassin spectre antimage huskar spirit_breaker|spirit_breaker crystal_maiden vengefulspirit
kez|1,2|ph R mob inv sil lock burst disp|phase desol sny bkb daed satanic|axe bloodseeker legion_commander doom_bringer troll_warlord|magnataur crystal_maiden slardar
bex|4,5|mg lock init push tf rng slow|arcane aether glim force aghs|bloodseeker abaddon doom_bringer silencer puck storm_spirit beastmaster riki|faceless_void magnataur mars
largo|5,4,3|mg T sav heal disp lock aoe buff slow|arcane mek glim greaves force|ancient_apparition silencer axe viper life_stealer|troll_warlord luna gyrocopter
`;

/* Aturan pick: kalau kandidat punya tag A dan musuh punya tag B -> bobot, alasan */
KB.vs = [
  ['aoe','ill',2.2,'AoE-nya menyapu ilusi {x}'], ['aoe','sum',1.7,'AoE-nya menghabisi pasukan {x}'],
  ['lock','mob',.8,'disable keras untuk menahan {x}'], ['sil','mob',1.3,'silence mematikan mobilitas {x}'],
  ['hex','mob',1.2,'hex instan menghentikan {x}'], ['root','mob',.8,'root/leash menahan {x} kabur'],
  ['brk','pas',2,'break mematikan pasif {x}'], ['det','inv',1.6,'bisa membuka invis {x}'],
  ['ah','heal',2.4,'anti-heal menutup heal {x}'], ['mb','mana',1.7,'menguras mana {x}'],
  ['shred','T',1.4,'damage %HP menembus {x}'], ['pu','T',.5,'pure damage tembus armor {x}'],
  ['burst','sq',.7,'burst membunuh {x} yang tipis'], ['mob','slow',.6,'mudah menjangkau {x}'],
  ['init','rng',.8,'bisa membuka dan menangkap {x}'], ['eva','R',.9,'bikin serangan {x} meleset'],
  ['dis','R',1.6,'mengganggu right-click {x}'], ['sav','burst',.7,'menyelamatkan teman dari burst {x}'],
  ['sav','tgt',.6,'menyelamatkan teman dari {x}'], ['disp','dot',1,'dispel membuang DoT {x}'],
  ['disp','buff',.7,'dispel menghapus buff {x}'], ['bkb','late',.6,'disable tembus BKB untuk {x}'],
  ['T','burst',.5,'tahan terhadap burst {x}'], ['ill','tgt',.8,'ilusi menyulitkan spell target {x}'],
  ['sil','chan',.8,'silence memotong channeling {x}'], ['early','late',.6,'menekan {x} sebelum jadi'],
  ['arm','T',.6,'menurunkan armor {x}']
];
/* Sinergi teman: tag A pada kandidat, tag B pada teman */
KB.syn = [
  ['tf','aoe',.7,'ulti teamfight digabung AoE {x}'], ['aoe','tf',.7,'AoE masuk saat ulti {x}'],
  ['sav','R',.8,'menjaga {x} tetap hidup'], ['init','burst',.5,'membuka jalan untuk burst {x}'],
  ['lock','R',.45,'disable supaya {x} bisa memukul'], ['arm','R',.6,'armor turun, pukulan {x} makin sakit'],
  ['R','arm',.5,'manfaatkan pengurangan armor {x}'], ['push','push',.5,'push bareng {x}'],
  ['glob','glob',.5,'gank global bareng {x}'], ['init','slow',.3,'membuka fight untuk {x}'],
  ['late','sav',.4,'aman farming berkat {x}'], ['burst','lock',.35,'burst setelah disable {x}']
];

/* Item situasional. u = siapa yang beli:
   R right-click core, M melee, G ranged (syarat tambahan), C caster core, T offlane/tank, S support
   vs = tag musuh dan bobot; team = cukup satu orang di tim */
/* Item yang masuk akal cuma untuk hero tertentu */
KB.only = {
  bf:'antimage phantom_assassin juggernaut',
  rad:'spectre alchemist necrolyte skeleton_king abyssal_underlord naga_siren dragon_knight abaddon centaur',
  orchid:'storm_spirit queenofpain puck void_spirit ember_spirit clinkz windrunner broodmother naga_siren furion obsidian_destroyer silencer weaver riki templar_assassin lone_druid tinker invoker leshrac death_prophet bloodseeker slark skywrath_mage arc_warden pugna',
  bt:'clinkz windrunner broodmother naga_siren furion weaver riki templar_assassin lone_druid bloodseeker phantom_assassin drow_ranger arc_warden sniper',
  diff:'antimage phantom_lancer naga_siren riki slark ursa meepo spectre bloodseeker phantom_assassin'
};
/* Fungsi sama: cukup satu dalam satu build (kecuali memang dua-duanya build inti hero) */
KB.same = ['linken lotus', 'orchid bt hex', 'vessel skadi crella', 'ghost eblade crella', 'manta eul lotus', 'mkb bt', 'silver khanda',
  'mjol gleip bf rad', 'pipe shroud', 'force pike', 'halb ghost eblade', 'abyss hex', 'eul ww', 'aeon linken'];
/* Item bertahan/utility. Hero right-click cukup satu, caster dua, supaya tetap punya damage. */
KB.util = 'linken lotus halb bm eul ww force aeon shiva ghost crella pipe crim shroud vessel greaves solar glim atos';
/* Item yang mubazir karena kit hero sendiri sudah melakukannya, atau tidak cocok dengan cara mainnya */
KB.avoid = {
  antimage:'lotus halb', life_stealer:'bkb manta lotus', slark:'manta lotus silver', juggernaut:'lotus', ursa:'lotus', phantom_lancer:'mjol null silver lotus',
  naga_siren:'mjol lotus', terrorblade:'mjol bm lotus', chaos_knight:'mjol lotus', riki:'silver', clinkz:'silver', bounty_hunter:'silver', weaver:'silver',
  templar_assassin:'silver', bristleback:'mkb silver abyss force null manta', huskar:'mkb silver manta', viper:'mkb silver', razor:'mkb', muerta:'mkb silver',
  obsidian_destroyer:'mkb silver', medusa:'silver bm lotus', spectre:'mjol lotus', abaddon:'eul greaves', legion_commander:'eul manta', timbersaw:'',
  tidehunter:'bkb', storm_spirit:'force', queenofpain:'force', puck:'force', ember_spirit:'force', void_spirit:'force', morphling:'lotus', meepo:'lotus mjol',
  arc_warden:'lotus', gyrocopter:'lotus', night_stalker:'silver', nyx_assassin:'silver'
};
delete KB.avoid.timbersaw;
KB.items = [
  {k:'bkb',u:'RCT',vs:{lock:1,sil:1.2,hex:1,mg:.7,root:.5},min:3.4,why:'kebal stun, silence, dan spell magic dari'},
  {k:'mkb',u:'R',vs:{eva:3.2},min:3,why:'pukulan tembus evasion/miss dari'},
  {k:'silver',u:'R',vs:{pas:1.9},ex:'bristleback spectre huskar phantom_assassin',min:3.6,why:'break: pasif mati untuk'},
  {k:'khanda',u:'C',vs:{pas:1.3},ex:'bristleback spectre huskar',min:3.6,why:'break lewat spell target untuk'},
  {k:'null',u:'R',vs:{buff:1.6,sav:1.5},ex:'windrunner necrolyte pugna',min:2.9,why:'dispel terus-menerus Glimmer, Ghost, dan buff dari'},
  {k:'skadi',u:'R',vs:{heal:1.4,mob:.6,T:.4},ex:'huskar morphling alchemist',min:3.6,why:'slow dan potong heal 50% untuk'},
  {k:'vessel',u:'S',vs:{heal:1.6,T:.8,shred:.2},ex:'huskar alchemist morphling life_stealer necrolyte',min:2.4,team:1,why:'potong heal 70% dan gerus HP untuk'},
  {k:'crella',u:'CTS',vs:{heal:1.3,R:.4},ex:'huskar slark necrolyte',min:4.2,team:1,why:'aura potong heal 30% (90% saat aktif) untuk'},
  {k:'mjol',u:'R',vs:{ill:2.2,sum:1.7},min:2.1,why:'petir membersihkan pasukan/ilusi'},
  {k:'bf',u:'RM',vs:{ill:2,sum:1.4},min:3.8,why:'cleave membersihkan pasukan/ilusi'},
  {k:'rad',u:'T',vs:{ill:2,inv:.7,sum:1},min:3,why:'burn area melawan ilusi dan Blink dari'},
  {k:'gleip',u:'GS',vs:{mob:1.1,ill:1.2},min:3.2,why:'root area menahan'},
  {k:'shiva',u:'CT',vs:{R:.9,ill:1,ph:.5},min:3.2,why:'armor dan turunkan attack speed'},
  {k:'ac',u:'RMT',vs:{ph:.8,R:.5},min:4,why:'armor tim melawan damage fisik'},
  {k:'crim',u:'T',vs:{ph:.8,sum:1.3,ill:1.2},min:3.2,team:1,why:'blok pukulan untuk satu tim dari'},
  {k:'pipe',u:'TS',vs:{mg:1.1,aoe:.5},min:3.3,team:1,why:'barrier magic satu tim melawan'},
  {k:'shroud',u:'T',vs:{mg:1.1,dot:.6},min:3.6,why:'magic resist bertumpuk melawan spell'},
  {k:'mslay',u:'RG',vs:{mg:1,burst:.5},ex:'zuus leshrac lina storm_spirit skywrath_mage',min:4.4,why:'potong 40% damage spell dari'},
  {k:'halb',u:'TS',vs:{R:1.3,late:.6},ex:'huskar ursa troll_warlord sniper drow_ranger',min:2.9,team:1,why:'disarm 3 detik untuk'},
  {k:'ghost',u:'S',vs:{R:1.1,ph:.4},ex:'phantom_assassin ursa slark troll_warlord',min:3.4,why:'kebal fisik saat dilompati'},
  {k:'eblade',u:'C',vs:{R:.8,ph:.4},ex:'phantom_assassin ursa sven',min:4,why:'kebal fisik dan nuke tambahan melawan'},
  {k:'glim',u:'S',vs:{mg:.9,burst:.6},min:2.2,why:'barrier magic + invis untuk teman melawan'},
  {k:'force',u:'S',vs:{root:.6,tf:1,slow:.2,tgt:.4},ex:'rattletrap mars slark pudge disruptor',min:2.2,why:'keluarkan teman dari posisi buruk lawan'},
  {k:'lotus',u:'TS',vs:{tgt:1.4,sil:.7,dot:.4},ex:'doom_bringer lion bane legion_commander batrider beastmaster',min:3,team:1,why:'pantulkan/dispel spell target dari'},
  {k:'linken',u:'RC',vs:{tgt:1.4},ex:'doom_bringer batrider beastmaster legion_commander bane vengefulspirit pudge',min:3.6,why:'blok spell target penting dari'},
  {k:'manta',u:'R',vs:{sil:1.5,root:.8,dot:.6},ex:'bloodseeker silencer',min:3,why:'dispel silence, slow, dan root dari'},
  {k:'eul',u:'CS',vs:{sil:1.4,chan:.7,buff:.3},min:2.9,why:'dispel diri dan potong channeling'},
  {k:'aeon',u:'CS',vs:{burst:1,lock:.5,init:.4},ex:'phantom_assassin legion_commander batrider',min:4,why:'selamat dari combo sekali bunuh'},
  {k:'bm',u:'RMT',vs:{burst:1,R:.5},ex:'phantom_assassin sniper drow_ranger legion_commander nevermore zuus',min:3.6,why:'balikkan damage besar dari'},
  {k:'pike',u:'RG',vs:{init:.6,mob:.6},ex:'ursa sven troll_warlord slark huskar',min:3.6,why:'jaga jarak dari'},
  {k:'hex',u:'CS',vs:{mob:1.1,late:.9,R:.4},ex:'storm_spirit slark weaver puck antimage',min:3.6,late:1,why:'hex instan untuk'},
  {k:'orchid',u:'RC',vs:{mob:1.1,mana:.6},ex:'storm_spirit puck queenofpain ember_spirit void_spirit weaver',min:3.3,why:'silence untuk mengunci'},
  {k:'bt',u:'R',vs:{eva:1.4,mob:.6},ex:'windrunner phantom_assassin',min:3.8,late:1,why:'silence dan pukulan pasti kena ke'},
  {k:'abyss',u:'RM',vs:{mob:1,late:.5},ex:'slark weaver antimage storm_spirit',min:3.4,late:1,why:'stun tembus BKB untuk'},
  {k:'diff',u:'RM',vs:{mana:1.2,mob:.3},ex:'medusa skeleton_king omniknight',min:3.4,why:'bakar mana dan slow'},
  {k:'atos',u:'S',vs:{mob:.9,slow:.1},ex:'slark weaver ursa',min:2.6,why:'root jarak jauh untuk'},
  {k:'solar',u:'S',vs:{ph:.7,R:.5},min:3.4,why:'armor dan barrier fisik untuk core kita melawan'},
  {k:'greaves',u:'TS',vs:{sil:1,aoe:.6,dot:.7},min:3.6,team:1,why:'heal tim dan dispel diri melawan'},
  {k:'satanic',u:'R',vs:{burst:.5,ph:.4,R:.3},min:4,late:1,why:'heal instan saat adu pukul lawan'},
  {k:'heart',u:'T',vs:{shred:-1,dot:.7,mg:.5},min:3.6,late:1,why:'HP tebal melawan damage'}
];
KB.label = {ph:'Fisik',mg:'Magic',pu:'Pure',R:'Right-click',C:'Caster',T:'Tanky',inv:'Invis',ill:'Ilusi',sum:'Summon',
  eva:'Evasion',heal:'Heal besar',pas:'Andalkan pasif',mob:'Lincah',sil:'Silence',lock:'Disable',hex:'Hex',bkb:'Tembus BKB',
  aoe:'AoE',burst:'Burst',tf:'Ulti teamfight',push:'Push',glob:'Global',late:'Late game',early:'Early game',sav:'Penyelamat',
  init:'Inisiator',brk:'Break',ah:'Anti-heal',mb:'Bakar mana',det:'Reveal',root:'Root'};
