// Concepts and examples from Bobby's April 9 and May 6 draft guides.
// A time points to the explanation. The historical examples do not assign current meta tiers.
export const GUIDE_RULES = {
  banEnemyFirst: {part: 2, seconds: 820, text: "Соперник выбирает первым. Уберите трёх сильнейших стартовых бойцов этой карты, вокруг которых он может собрать тройку."},
  banPreserveFirst: {part: 2, seconds: 1026, text: "Оставьте открытым лучший стартовый пик, доступный вашей команде."},
  banReply: {part: 2, seconds: 1080, text: "При своём первом ходе выгодно убрать сопернику надёжный ответ на пиках 2–3."},
  banLast: {part: 2, seconds: 1225, text: "При своём первом ходе можно забанить бойца, который шестым пиком получит слишком выгодные условия на этой карте."},
  banWall: {part: 2, seconds: 1237, text: "Проверьте угрозы от укрытий. На Hard Rock Mine опасны отскоки Рико, а на картах со стенами силён Шейд."},
  aggroOpen: {part: 1, seconds: 823, text: "В Броулболе, Захвате кристаллов, Горячей зоне и Ограблении ищите первого бойца, способного остановить врыв."},
  aggroReply: {part: 1, seconds: 1890, text: "На пиках 2–3 возьмите своего антитанка. Если первый пик соперника слаб против врыва, добавьте напарника, который быстро сближается."},
  passiveOpen: {part: 1, seconds: 2257, text: "В Нокауте и Награде за поимку открывайте драфт бойцом, который играет на дистанции и переживёт давление вблизи."},
  passiveReply: {part: 2, seconds: 1114, text: "На пиках 2–3 в Нокауте и Награде за поимку Белль или Байрон оставляют несколько вариантов для третьего бойца."},
  balancedReply: {part: 2, seconds: 1133, text: "На ходах 2–3 важны оба следующих боя. Выберите бойца, который выдержит ответ соперника после первого удачного матчапа."},
  denyLast: {part: 1, seconds: 649, text: "На пиках 4–5 проверьте, сможет ли кто-то из вашей тройки достать метателя за стеной. Прыжок или рывок закрывает сопернику такой шестой пик."},
  fill: {part: 1, seconds: 1930, text: "На пиках 4–5 дополните уже взятых союзников. В агрессивном режиме нужна защита от врыва, затем можно добавить давление, запас здоровья или поддержку."},
  last: {part: 1, seconds: 1966, text: "Шестой боец видит всю тройку соперника. Ищите общую слабость всех трёх и учитывайте, кого уже закрывают союзники."},
  antiTank: {part: 2, seconds: 166, text: "Взрывной урон и остановка вблизи помогают против танков и рывков. Ворон решает ту же задачу ядом, замедлением и прыжком."},
  control: {part: 2, seconds: 534, text: "Контроллер удерживает занятую позицию и мешает антитанкам на средней дистанции. Против нескольких бойцов с большим здоровьем ему нужен урон союзников."},
  spaceMaker: {part: 2, seconds: 600, text: "Мобильный боец добирается до снайпера или метателя, отвлекает противников и даёт союзникам пройти вперёд."},
  tank: {part: 1, seconds: 1504, text: "Плотный танк выдерживает врыв мобильного соперника. Этот ответ особенно силён, когда остальным противникам не хватает урона."},
  thrower: {part: 1, seconds: 264, text: "Оставляйте уязвимого метателя на поздний ход. Стены дают безопасную позицию, пока противник не может быстро добраться до него."},
  throwerCover: {part: 1, seconds: 2403, text: "Метатель на ходах 4–5 силён против двух дальников, если союзник может остановить ответный последний пик вроде Мортиса."},
  willow: {part: 1, seconds: 399, text: "Уиллоу можно открыть раньше обычного метателя. Гаджет и Супер защищают её при сближении."},
  berry: {part: 1, seconds: 437, text: "Берри лечит команду на зоне и наносит урон сейфу из-за стен. Антихил Ворона и разрушение укрытий снижают его ценность."},
  sirius: {part: 2, seconds: 573, text: "Сириус мешает танкам, но уступает классическим метателям, которые достают его с большей дистанции."},
  flexibleSniper: {part: 1, seconds: 1283, text: "Ловушки Белль, щит Гаса и лечение Байрона помогают команде выдержать давление даже на короткой дистанции."},
  support: {part: 1, seconds: 1697, text: "Поддержка усиливает уже выбранный источник урона. Когда у соперника мало урона, лечение позволяет танку удерживать позицию."},
  counterCounter: {part: 1, seconds: 2550, text: "Закройте слабость союзника бойцом, который наказывает ожидаемый ответ соперника."},
  ball: {part: 1, seconds: 1837, text: "В Броулболе ценны прорыв с мячом, контроль вблизи и возможность освободить ворота для гола."},
  zone: {part: 1, seconds: 1985, text: "Для Горячей зоны оцените, кто сможет занять точку и удержать её. Лу замораживает проход, а танк пользуется низким уроном соперника."},
  gem: {part: 1, seconds: 2048, text: "В Захвате кристаллов добавьте бойца, который сможет добраться до носителя и перехватить кристаллы."},
  heist: {part: 1, seconds: 2091, text: "В Ограблении вместе с матчапом проверяйте суммарный урон по сейфу. Три удачных дуэли бесполезны, если команде некому атаковать цель."},
  chuckRace: {part: 1, seconds: 2127, text: "Против Чака в Ограблении важен ответный урон по сейфу. Ворон, Колетт, Нита и 8-Бит могут зарядиться на нём и перейти в атаку."},
  bounty: {part: 1, seconds: 2304, text: "В Награде за поимку быстрый боец может взять синюю звезду. Команде нужно сохранить это преимущество."},
  knockout: {part: 1, seconds: 2358, text: "В Нокауте усиливается ценность способностей, решающих раунд при сближении в газу. R-T сохраняет угрозу и вблизи."},
  lateSniper: {part: 1, seconds: 1264, text: "Пайпер и Мэнди зависят от дистанции. Открытая линия и отсутствие вражеского врыва делают поздний пик надёжнее."}
};

// The primary role groups follow Bobby's role sheet. Multiple roles are intentional:
// the second video revises Lumi, and several brawlers can cover a second job.
export const GUIDE_PROFILES = {
  antiTank: ["8-bit","charlie","chester","clancy","colette","colt","cordelius","crow","emz","finx","gale","griff","lou","maisie","meg","moe","nita","otis","rico","ruffs","sandy","shelly","spike","surge","tara","willow"],
  control: ["amber","bo","bonnie","eve","gene","janet","jessie","leon","lola","lumi","meeple","mr-p","najia","pam","pearl","penny","ruffs","squeak","stu"],
  spaceMaker: ["alli","bibi","bull","buzz","carl","chuck","darryl","edgar","gigi","kaze","kenji","lily","melodie","mico","mina","mortis","ollie","sam","shade"],
  tank: ["ash","bibi","bull","buster","draco","el-primo","fang","frank","hank","jacky","rosa","trunk"],
  thrower: ["barley","berry","dynamike","grom","juju","larry-lawrie","sirius","sprout","tick","willow","ziggy"],
  sniper: ["angelo","bea","belle","brock","byron","gus","mandy","nani","pierce","piper","r-t"],
  support: ["berry","doug","glowy","gray","jae-yong","kit","max","poco"],
  passiveThrower: ["tick","sprout","grom"],
  flexibleSniper: ["belle","byron","gus","pierce","r-t","angelo"],
  passiveOpener: ["gene","pierce","leon","r-t","angelo"],
  passiveReply: ["belle","byron","gus","pierce","r-t","bo","jae-yong"],
  aggroReply: ["stu","lumi","ruffs","mortis","edgar"],
  blueStar: ["mina","mortis","kaze","carl","jae-yong"],
  knockoutHyper: ["r-t","meeple","mandy","leon","bo","ollie"],
  gemSteal: ["chester","moe","lily","shade"],
  safeDamage: ["8-bit","berry","bibi","bull","chuck","colette","colt","crow","darryl","kaze","melodie","mico","moe","nita"],
  zoneHold: ["lou","finx","crow","berry","draco","clancy","gray"],
  wallThreat: ["rico","shade","dynamike","barley","grom","juju","larry-lawrie","tick","sprout"]
};

// Each example is directional. Mode-specific objective and map examples are kept below
// so, for example, racing a Chuck on Heist never implies countering him in a duel.
export const COUNTERS = {
  amber: ["crow","lou"],
  belle: ["crow","gene","r-t"],
  brock: ["crow","squeak"],
  crow: ["berry","bibi","bull","el-primo","kaze","melodie"],
  draco: ["kenji"],
  dynamike: ["emz","rico"],
  frank: ["alli","kaze","kenji","lily"],
  grom: ["belle","r-t"],
  hank: ["alli","kaze","kenji","lily"],
  kaze: ["barley","dynamike","grom","juju","larry-lawrie","sprout","tick","ziggy"],
  kenji: ["barley","dynamike","grom","juju","larry-lawrie","meeple","sprout","tick","ziggy"],
  mortis: ["barley","dynamike","grom","juju","larry-lawrie","leon","sprout","tick","ziggy"],
  nani: ["belle","byron","pierce","piper"],
  nita: ["bibi"],
  pierce: ["lou"],
  piper: ["crow"],
  shelly: ["edgar","mortis"],
  tick: ["belle","r-t"],
  trunk: ["alli","kaze","kenji","lily"]
};

// Pair interactions work in either direction. The engine can read either key.
export const SYNERGIES = {
  alli: ["lou"],
  berry: ["draco"],
  bibi: ["crow"],
  bull: ["crow","gus"],
  crow: ["bibi","bull","kaze","melodie"],
  darryl: ["gus"],
  draco: ["berry","poco"],
  gene: ["max"],
  gus: ["bull","darryl"],
  kaze: ["crow"],
  lou: ["alli"],
  max: ["gene","r-t"],
  melodie: ["crow"],
  poco: ["draco"],
  "r-t": ["max"]
};

// In the quizzes these are examples, not current win-rate rankings.
// A scenario applies only with the listed side, pick, and named picks when specified.
export const GUIDE_EXAMPLES = [
  {map:"ring-of-fire", turn:1, recommend:["lou","crow","finx"], part:1, seconds:2672, text:"Открытие Лу позволяет остановить врыв и замораживать точку."},
  {map:"ring-of-fire", turn:4, allies:["lou"], enemies:["pierce","amber"], recommend:["alli"], part:1, seconds:966, text:"Алли добирается через траву до Пирса и Эмбер, а Лу страхует её против плотного ответа."},
  {map:"shooting-star", turn:6, allies:["r-t","belle"], enemies:["nani","piper","bea"], recommend:["tick","sprout","grom"], part:1, seconds:2684, text:"У Нани, Пайпер и Беа нет быстрого входа за стену. Последним ходом можно взять метателя."},
  {map:"sneaky-fields", turn:2, enemies:["crow"], recommend:["otis","chester","nita"], part:1, seconds:2701, text:"После первого Ворона полезен второй надёжный антитанк."},
  {map:"hard-rock-mine", turn:2, enemies:["ruffs"], recommend:["lily","bull","bibi"], part:1, seconds:2743, text:"Ранний Раффс даёт окно бойцу, который может сократить дистанцию."},
  {map:"hideout", turn:2, enemies:["pierce"], recommend:["nani","belle","byron","gus"], part:1, seconds:2783, text:"Нани достаёт Пирса. Белль, Байрон и Гас дают более гибкое продолжение драфта."},
  {map:"open-business", turn:5, allies:["chester","nita"], enemies:["bibi","meeple"], recommend:["bull","kaze","kenji"], part:1, seconds:2813, text:"Антитанки уже есть. Подвижный союзник лишает соперника удобного последнего метателя."},
  {map:"double-swoosh", bansFor:"second", recommend:["crow","colette","otis","chester","sirius"], part:2, seconds:1320, text:"В примере Bobby убирает сильные первые пики, способные остановить давление у кристаллов."},
  {map:"belles-rock", bansFor:"second", recommend:["pierce","gene"], part:2, seconds:1330, text:"Пирс и Джин оставляют сопернику множество вариантов на следующих ходах."},
  {map:"hideout", bansFor:"first", recommend:["belle","byron"], part:1, seconds:1336, text:"Белль и Байрон дают сопернику надёжную пару на пиках 2–3."},
  {map:"hard-rock-mine", bansFor:"first", recommend:["rico"], part:2, seconds:1237, text:"Рико последним ходом может занять линию и контролировать проходы отскоками."},
  {map:"open-business", bansFor:"second", recommend:["crow","colette","sirius"], part:2, seconds:1361, text:"Блокируйте сильное открытие, которое сохранит контроль на точке."}
];
