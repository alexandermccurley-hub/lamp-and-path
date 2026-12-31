// Books: name | short | chapters | shelf | when written | era it mostly describes (index into ERAS)
const BOOKS = `Genesis|Gen|50|0|About 1446 to 1406 BC, traditionally by Moses|1
Exodus|Exod|40|0|About 1446 to 1406 BC, traditionally by Moses|2
Leviticus|Lev|27|0|About 1446 to 1406 BC, traditionally by Moses|2
Numbers|Num|36|0|About 1446 to 1406 BC, traditionally by Moses|2
Deuteronomy|Deut|34|0|About 1406 BC, traditionally by Moses|2
Joshua|Josh|24|1|Not stated; often placed in the 1300s BC or later|3
Judges|Judg|21|1|Not stated; often placed around 1000 BC|3
Ruth|Ruth|4|1|Not stated; no earlier than David|3
1 Samuel|1 Sam|31|1|Not stated; often placed after 930 BC|4
2 Samuel|2 Sam|24|1|Not stated; often placed after 930 BC|4
1 Kings|1 Kgs|22|1|About 560 to 540 BC in its final form|5
2 Kings|2 Kgs|25|1|About 560 to 540 BC in its final form|5
1 Chronicles|1 Chr|29|1|About 450 to 400 BC|4
2 Chronicles|2 Chr|36|1|About 450 to 400 BC|5
Ezra|Ezra|10|1|About 450 to 400 BC|7
Nehemiah|Neh|13|1|About 430 to 400 BC|7
Esther|Esth|10|1|About 460 to 350 BC|7
Job|Job|42|2|Not stated and debated; the setting looks patriarchal|1
Psalms|Ps|150|2|Many authors, from Moses to after the exile|4
Proverbs|Prov|31|2|Mostly Solomon, about 950 BC; collected to about 700 BC|4
Ecclesiastes|Eccl|12|2|Traditionally Solomon, about 935 BC; debated|4
Song of Solomon|Song|8|2|Traditionally Solomon, about 960 BC; debated|4
Isaiah|Isa|66|3|About 740 to 680 BC; many critical scholars date chapters 40 to 66 later|6
Jeremiah|Jer|52|3|About 627 to 580 BC|6
Lamentations|Lam|5|3|About 586 BC|6
Ezekiel|Ezek|48|3|About 593 to 571 BC|7
Daniel|Dan|12|3|Traditionally about 535 BC; many critical scholars say about 165 BC|7
Hosea|Hos|14|4|About 755 to 715 BC|5
Joel|Joel|3|4|Not stated; proposals run from the 800s to the 400s BC|5
Amos|Amos|9|4|About 760 BC|5
Obadiah|Obad|1|4|Probably soon after 586 BC; debated|6
Jonah|Jonah|4|4|Set about 760 BC; date of writing not stated|5
Micah|Mic|7|4|About 735 to 700 BC|5
Nahum|Nah|3|4|About 660 to 612 BC|6
Habakkuk|Hab|3|4|About 609 to 600 BC|6
Zephaniah|Zeph|3|4|About 630 BC|6
Haggai|Hag|2|4|520 BC|7
Zechariah|Zech|14|4|520 BC and after|7
Malachi|Mal|4|4|About 430 BC|7
Matthew|Matt|28|5|About AD 50 to 70; some say later|9
Mark|Mark|16|5|About AD 50 to 70|9
Luke|Luke|24|5|About AD 60 to 80|9
John|John|21|5|About AD 85 to 95; some say before 70|9
Acts|Acts|28|5|About AD 62 to 80|10
Romans|Rom|16|6|About AD 57, by Paul|10
1 Corinthians|1 Cor|16|6|About AD 55, by Paul|10
2 Corinthians|2 Cor|13|6|About AD 56, by Paul|10
Galatians|Gal|6|6|About AD 48 to 55, by Paul|10
Ephesians|Eph|6|6|About AD 60 to 62, by Paul|10
Philippians|Phil|4|6|About AD 61, by Paul|10
Colossians|Col|4|6|About AD 60 to 62, by Paul|10
1 Thessalonians|1 Thess|5|6|About AD 50 to 51, by Paul|10
2 Thessalonians|2 Thess|3|6|About AD 51, by Paul|10
1 Timothy|1 Tim|6|6|About AD 62 to 65, by Paul|10
2 Timothy|2 Tim|4|6|About AD 64 to 67, by Paul|10
Titus|Titus|3|6|About AD 62 to 65, by Paul|10
Philemon|Phlm|1|6|About AD 60 to 62, by Paul|10
Hebrews|Heb|13|7|Author not named; probably before AD 70|10
James|Jas|5|7|About AD 45 to 62|10
1 Peter|1 Pet|5|7|About AD 62 to 64|10
2 Peter|2 Pet|3|7|About AD 64 to 68; debated|10
1 John|1 John|5|7|About AD 85 to 95|10
2 John|2 John|1|7|About AD 85 to 95|10
3 John|3 John|1|7|About AD 85 to 95|10
Jude|Jude|1|7|About AD 65 to 80|10
Revelation|Rev|22|7|About AD 95; some say before 70|10`.split('\n').map((l, i) => { const p = l.split('|'); return { i, name: p[0], ab: p[1], ch: +p[2], shelf: +p[3], written: p[4], era: +p[5] }; });

const SHELVES = ['Law', 'History', 'Poetry and wisdom', 'Major prophets', 'Minor prophets', 'Gospels and Acts', 'Paul’s letters', 'General letters and Revelation'];

// sky top, sky low, far hill, near hill, text on sky. yrs = span used on the to-scale bar.
const ERAS = [
  { id: 'beginnings', books: 'Genesis 1–11', name: 'Beginnings', when: 'Undated', t: 'ot', art: 'ark', sky: ['#071d2b', '#3b7f90', '#1b5463', '#06202a'], ink: '#fff' },
  { id: 'patriarchs', books: 'Genesis 12–50; Job', name: 'The patriarchs', when: 'About 2166 to 1805 BC', yrs: [-2166, -1805], t: 'ot', art: 'tent', sky: ['#24606d', '#f0b98a', '#c9815c', '#7d4636'], ink: '#fff' },
  { id: 'exodus', books: 'Exodus to Deuteronomy', name: 'Exodus and wilderness', when: 'About 1526 to 1406 BC', yrs: [-1526, -1406], t: 'ot', art: 'sinai', sky: ['#c4492b', '#f5a55b', '#a8432a', '#5f2219'], ink: '#fff' },
  { id: 'judges', books: 'Joshua, Judges, Ruth, 1 Samuel 1–7', name: 'Conquest and judges', when: 'About 1406 to 1050 BC', yrs: [-1406, -1050], t: 'ot', art: 'walls', sky: ['#e9b765', '#f9e3b0', '#a99552', '#5d6238'], ink: '#2c2410' },
  { id: 'kingdom', books: '1 Samuel 8 to 1 Kings 11; Psalms to Song of Solomon', name: 'The united kingdom', when: 'About 1050 to 931 BC', yrs: [-1050, -931], t: 'ot', art: 'temple', sky: ['#52a9b8', '#fbe6b5', '#d3a155', '#8b6130'], ink: '#0b2f36' },
  { id: 'divided', books: '1 Kings 12 to 2 Kings 17; Isaiah, Hosea, Amos, Jonah, Micah', name: 'The divided kingdom', when: '931 to 722 BC', yrs: [-931, -722], t: 'ot', art: 'crown', sky: ['#33707e', '#d9b98d', '#8d7c5e', '#4d4a3c'], ink: '#fff' },
  { id: 'judah', books: '2 Kings 18–25; Isaiah, Jeremiah, Lamentations', name: 'Judah alone', when: '722 to 586 BC', yrs: [-722, -586], t: 'ot', art: 'fire', sky: ['#4a2430', '#d5583a', '#6d2a2b', '#34151c'], ink: '#fff' },
  { id: 'exile', books: 'Daniel, Ezekiel, Ezra to Esther, Haggai to Malachi', name: 'Exile and return', when: '605 to about 430 BC', yrs: [-586, -430], t: 'ot', art: 'gate', sky: ['#2b4e63', '#c79b86', '#735f66', '#3b3a48'], ink: '#fff' },
  { id: 'between', books: 'No book is set here. Daniel 8 and 11 look ahead.', name: 'Between the testaments', when: 'About 430 to 6 BC', yrs: [-430, -6], t: 'mid', art: 'scroll', sky: ['#0a1f2e', '#4a7186', '#28495a', '#0b1f2b'], ink: '#fff' },
  { id: 'christ', books: 'Matthew, Mark, Luke, John', name: 'The life of Christ', when: 'About 6 BC to AD 33', yrs: [-6, 33], t: 'nt', art: 'bethlehem', sky: ['#ffb35c', '#fff3d2', '#e58a55', '#a9502f'], ink: '#3a1708' },
  { id: 'church', books: 'Acts, the letters, Revelation', name: 'The early church', when: 'About AD 30 to 95', yrs: [33, 100], t: 'nt', art: 'ship', sky: ['#5cb7c9', '#dff2ec', '#3f8c9c', '#17596a'], ink: '#062a33' },
  { id: 'come', books: 'Matthew 24, 1 Thessalonians 4, Revelation 21–22', name: 'Yet to come', when: 'No date given', t: 'nt', art: 'city', sky: ['#fff1c9', '#ffffff', '#f7d387', '#e2a94e'], ink: '#3b2708' }
];

const CERT = { T: 'Reckoned from the text', A: 'Approximate', D: 'Debated', F: 'Well established', U: 'Undated' };

// id | era | name | date | certainty | picture | passages | key verse | what happened | note on the date
const EVENT_SRC = `creation|0|Creation|Undated|U|star|Gen 1:1-2:3|Gen 1:1|God makes the heavens and the earth, and man in his own image, and rests on the seventh day.|Ussher’s 4004 BC adds up the genealogies. Others hold that the genealogies skip generations, or read the days differently.
fall|0|The fall|Undated|U|tree|Gen 2:4-3:24|Gen 3:15|Adam and Eve eat the forbidden fruit and are sent out of the garden. God promises that the woman’s seed will bruise the serpent’s head.|
flood|0|The flood|Undated|U|ark|Gen 6:5-9:17|Gen 9:13|God judges the earth by water, saves Noah and his household in the ark, and sets the rainbow as the token of his covenant.|
babel|0|Tower of Babel|Undated|U|tower|Gen 11:1-9|Gen 11:9|Men build a tower to make themselves a name. God confounds their language and scatters them.|
call|1|God calls Abram|About 2091 BC|T|tent|Gen 11:27-12:9|Gen 12:3|Abram leaves Haran at seventy-five for a land God will show him.|Counts back from an Exodus in 1446 BC using Exodus 12:40 and the ages in Genesis. Reading the 430 years to include Canaan moves this about 215 years later, and a later Exodus moves it later still.
covenant|1|God’s covenant with Abram|Between about 2091 and 2080 BC|T|star|Gen 15:1-21; Gen 17:1-27|Gen 15:6|God promises Abram offspring like the stars and the land of Canaan. Circumcision follows in chapter 17 as the token.|
moriah|1|Abraham offers Isaac|About 2050 BC|A|altar|Gen 22:1-19|Gen 22:8|On a mountain in Moriah God stops Abraham’s hand and provides a ram in Isaac’s place.|Isaac’s age is not stated.
bethel|1|Jacob’s dream at Bethel|About 1929 BC|A|star|Gen 28:10-22|Gen 28:15|Fleeing Esau, Jacob sees a ladder reaching to heaven and hears the promise made to Abraham.|
sold|1|Joseph sold into Egypt|About 1898 BC|T|tent|Gen 37:1-36|Gen 37:28|Joseph’s brothers sell him at seventeen to merchants going down to Egypt.|
egypt|1|Jacob moves to Egypt|About 1876 BC|T|pyramid|Gen 45:1-46:34; Gen 50:15-21|Gen 50:20|Joseph, now ruling under Pharaoh, forgives his brothers and brings the family through the famine.|
moses|2|Birth of Moses|About 1526 BC|T|river|Exod 1:1-2:10|Exod 2:10|Pharaoh orders the Hebrew sons drowned. Moses is hidden in the river and raised by Pharaoh’s daughter.|Moses was eighty at the Exodus (Exodus 7:7).
bush|2|The burning bush|About 1446 BC|D|fire|Exod 3:1-4:17|Exod 3:14|God names himself I AM THAT I AM and sends Moses to bring Israel out.|
passover|2|Passover and Exodus|About 1446 BC|D|pyramid|Exod 11:1-12:51|Exod 12:13|The firstborn of Egypt die. Israel is spared under the blood of the lamb and leaves Egypt.|1 Kings 6:1 puts the Exodus 480 years before Solomon’s fourth year, which gives 1446 BC. Many scholars prefer the 1200s BC, partly from the city named in Exodus 1:11.
redsea|2|Crossing the Red Sea|About 1446 BC|D|river|Exod 14:1-15:21|Exod 14:14|God divides the sea. Israel crosses on dry ground and Pharaoh’s army drowns.|
sinai|2|The law at Sinai|About 1446 BC|D|sinai|Exod 19:1-20:26; Exod 24:1-18|Exod 20:3|God speaks the ten commandments and confirms the covenant with blood.|
tabernacle|2|The tabernacle raised|About 1445 BC|D|tent|Exod 40:1-38|Exod 40:34|The glory of the LORD fills the tabernacle on the first day of the second year.|
spies|2|The twelve spies|About 1445 BC|D|sinai|Num 13:1-14:45|Num 14:18|Israel refuses to enter the land. That generation will die in the wilderness over forty years.|
deut|2|Moses’ last words|About 1406 BC|D|scroll|Deut 1:1-34:12|Deut 6:5|On the plains of Moab Moses repeats the law, sets out blessing and curse, and dies in sight of the land.|
jericho|3|The fall of Jericho|About 1406 BC|D|walls|Josh 1:1-6:27|Josh 1:9|Israel crosses the Jordan. The walls of Jericho fall after seven days.|Follows the date of the Exodus.
shechem|3|Joshua renews the covenant|About 1380 BC|A|altar|Josh 24:1-33|Josh 24:15|Near the end of his life Joshua calls Israel to choose whom they will serve.|
deborah|3|Deborah and Barak|About 1200 BC|A|sinai|Judg 4:1-5:31|Judg 5:3|Israel defeats Sisera’s nine hundred iron chariots at the river Kishon.|The judges’ years overlap, so single dates are loose.
gideon|3|Gideon’s three hundred|About 1160 BC|A|fire|Judg 6:1-8:35|Judg 7:7|God cuts Gideon’s army to three hundred so that Israel cannot boast.|
ruth|3|Ruth comes to Bethlehem|About 1100 BC|A|field|Ruth 1:1-4:22|Ruth 1:16|A Moabite widow stays with Naomi, marries Boaz and becomes David’s great-grandmother.|
samuel|3|God calls Samuel|About 1090 BC|A|temple|1 Sam 1:1-3:21|1 Sam 3:10|The boy Samuel hears the LORD at Shiloh when the word of the LORD was rare.|
saul|4|Saul made king|About 1050 BC|A|crown|1 Sam 8:1-10:27; 1 Sam 15:1-35|1 Sam 15:22|Israel asks for a king like the nations. God gives Saul, then rejects him for disobedience.|
goliath|4|David and Goliath|About 1020 BC|A|field|1 Sam 16:1-17:58|1 Sam 17:47|David, already anointed by Samuel, kills the Philistine champion with a sling.|
jerusalem|4|David takes Jerusalem|About 1003 BC|A|walls|2 Sam 5:1-6:23|2 Sam 5:10|King over all Israel, David takes the city from the Jebusites and brings up the ark.|
davidcov|4|God’s covenant with David|About 995 BC|A|crown|2 Sam 7:1-29; Ps 89:1-52|2 Sam 7:16|David wants to build God a house. God promises David a house and a throne for ever.|
bathsheba|4|David, Bathsheba and Nathan|About 990 BC|A|crown|2 Sam 11:1-12:25; Ps 51:1-19|Ps 51:10|David takes Bathsheba and has Uriah killed. Nathan confronts him. The title of Psalm 51 ties it to this moment.|
templeone|4|Solomon’s temple|Begun about 966 BC|A|temple|1 Kgs 6:1-8:66|1 Kgs 8:27|Solomon builds in seven years, and the glory of the LORD fills the house at its dedication.|
split|5|The kingdom divides|931 BC|F|crown|1 Kgs 12:1-33|1 Kgs 12:28|Ten tribes follow Jeroboam, who sets golden calves at Bethel and Dan. Judah keeps David’s line.|Accurate to within about a year.
carmel|5|Elijah on Carmel|About 860 BC|A|fire|1 Kgs 17:1-19:18|1 Kgs 18:21|Fire falls on Elijah’s altar before the prophets of Baal.|
elisha|5|Elisha succeeds Elijah|About 850 BC|A|fire|2 Kgs 2:1-25; 2 Kgs 5:1-27|2 Kgs 2:11|Elijah goes up by a whirlwind, and Elisha takes up his mantle.|
jonah|5|Jonah sent to Nineveh|About 760 BC|A|ship|Jonah 1:1-4:11|Jonah 2:9|Jonah flees, is swallowed by a great fish, then preaches. Nineveh repents.|Placed by 2 Kings 14:25, in the reign of Jeroboam II.
isaiah|5|Isaiah’s vision and call|About 740 BC|F|temple|Isa 6:1-13|Isa 6:3|In the year king Uzziah died, Isaiah sees the Lord high and lifted up.|
immanuel|5|The sign of Immanuel|About 734 BC|A|scroll|Isa 7:1-9:7|Isa 7:14|With Judah under attack, Isaiah gives king Ahaz a sign. Matthew 1:22-23 says it is fulfilled in Christ’s birth.|
samaria|5|Samaria falls to Assyria|722 BC|F|fire|2 Kgs 17:1-41|2 Kgs 17:13|Assyria carries the northern kingdom away. The writer says why: they would not hear.|
sennacherib|6|Jerusalem delivered from Assyria|701 BC|F|walls|2 Kgs 18:1-19:37; Isa 36:1-37:38|2 Kgs 19:19|Hezekiah spreads Sennacherib’s letter before the LORD, and the army withdraws in a night.|
servant|6|Isaiah’s suffering servant|About 700 BC|D|scroll|Isa 52:13-53:12|Isa 53:5|Isaiah writes of one wounded for our transgressions. Acts 8:32-35 applies it to Jesus.|Written about 700 BC if by Isaiah himself. Many critical scholars place chapters 40 to 55 in the 540s BC.
josiah|6|Josiah finds the law|622 BC|F|scroll|2 Kgs 22:1-23:30|2 Kgs 22:13|The book of the law is found in the temple. Josiah tears his clothes and reforms Judah.|
newcov|6|A new covenant promised|About 590 BC|A|scroll|Jer 31:1-40|Jer 31:33|As Jerusalem nears its end, Jeremiah promises a covenant written on the heart.|
fallj|6|Jerusalem and the temple fall|586 BC|F|fire|2 Kgs 25:1-21; Lam 1:1-5:22|Lam 3:22|Babylon burns the temple and takes Judah into exile. Lamentations mourns the city.|Some reckon 587 BC.
daniel|7|Daniel taken to Babylon|605 BC|F|gate|Dan 1:1-2:49|Dan 2:44|Nebuchadnezzar takes the first captives. Daniel tells the king his dream of four kingdoms.|
ezekiel|7|Ezekiel sees God’s glory|593 BC|F|star|Ezek 1:1-3:27; Ezek 36:22-37:14|Ezek 36:26|Among the exiles by the river Chebar, Ezekiel sees visions, and later the valley of dry bones.|
furnace|7|The fiery furnace|About 585 BC|A|fire|Dan 3:1-30|Dan 3:17|Shadrach, Meshach and Abednego will not bow to the image and come out unharmed.|The year is not stated.
lions|7|Daniel in the lions’ den|About 538 BC|A|gate|Dan 5:1-6:28|Dan 6:22|Babylon falls to the Medes and Persians in 539 BC. Daniel keeps praying and is kept from the lions.|
cyrus|7|Cyrus sends the Jews home|538 BC|F|scroll|Ezra 1:1-3:13|Ezra 1:3|The first exiles return to rebuild, as Jeremiah had said.|
templetwo|7|The second temple finished|515 BC|F|temple|Ezra 5:1-6:22; Hag 1:1-2:23|Hag 2:9|After a long delay, Haggai and Zechariah stir the people to finish the house.|Often written 516 BC.
esther|7|Esther before the king|About 474 BC|F|crown|Esth 1:1-10:3|Esth 4:14|In Persia, Esther risks her life to save the Jews from Haman.|
ezra|7|Ezra teaches the law|458 BC|F|scroll|Ezra 7:1-10:44|Ezra 7:10|Ezra the scribe leads a second return and calls the people back to the law.|
nehemiah|7|Nehemiah rebuilds the wall|445 BC|F|walls|Neh 1:1-8:18|Neh 6:3|The wall of Jerusalem is finished in fifty-two days, against steady opposition.|
malachi|7|Malachi, the last prophet|About 430 BC|A|scroll|Mal 1:1-4:6|Mal 3:1|Malachi promises a messenger to prepare the way. Mark 1:2 applies it to John the Baptist.|
alexander|8|Alexander takes Judea|332 BC|F|crown|Dan 8:1-27|Dan 8:21|Greek rule and language spread through the east. Daniel 8 names the king of Grecia.|From history outside the Bible.
septuagint|8|The Law put into Greek|About 250 BC|A|scroll||Isa 40:8|Jews in Egypt begin the Greek translation that New Testament writers often quote.|From history outside the Bible.
maccabees|8|Temple defiled and restored|167 to 164 BC|F|temple|Dan 11:21-35; John 10:22-23|John 10:22|Antiochus IV profanes the temple and the Maccabees win it back. John 10:22 mentions the feast that remembers it.|From history outside the Bible.
rome|8|Rome takes Jerusalem|63 BC|F|walls||Gal 4:4|Pompey enters the city. Judea passes to Rome, and later to Herod.|From history outside the Bible.
birth|9|The birth of Jesus|About 6 to 4 BC|A|star|Matt 1:18-2:23; Luke 1:26-2:40; John 1:1-18|John 1:14|The Word is made flesh, born of the virgin Mary in Bethlehem.|Herod the Great was alive (Matthew 2:1), and is usually said to have died in 4 BC.
baptism|9|John baptizes Jesus|About AD 27 to 29|A|river|Matt 3:1-4:11; Mark 1:1-13; Luke 3:1-4:13; John 1:19-34|John 1:29|John calls him the Lamb of God. The Spirit descends and the Father speaks.|Luke 3:1 gives the fifteenth year of Tiberius.
nicodemus|9|Nicodemus comes by night|About AD 28 to 30|A|star|John 3:1-21|John 3:16|Jesus tells a ruler of the Jews that he must be born again.|
sermon|9|The Sermon on the Mount|About AD 28 to 31|A|sinai|Matt 5:1-7:29|Matt 5:3|Jesus teaches his disciples on a mountain, from the Beatitudes to the house on the rock.|
feeding|9|Five thousand fed|About AD 29 to 32|A|field|Matt 14:13-33; Mark 6:30-52; Luke 9:10-17; John 6:1-71|John 6:35|Five loaves and two fishes feed a multitude. It is the one miracle before the last week found in all four Gospels.|
transfig|9|The transfiguration|About AD 29 to 32|A|sinai|Matt 16:13-17:13; Mark 8:27-9:13; Luke 9:18-36|Matt 17:5|Peter, James and John see Jesus shine, with Moses and Elijah beside him.|
lazarus|9|Lazarus raised|AD 30 or 33|D|tomb|John 11:1-57|John 11:25|Four days after Lazarus died, Jesus calls him out of the tomb.|
entry|9|Entry into Jerusalem|AD 30 or 33|D|gate|Matt 21:1-17; Mark 11:1-19; Luke 19:28-48; John 12:12-19; Zech 9:9-10|Zech 9:9|Jesus rides in on an ass. Matthew 21:5 quotes Zechariah.|
supper|9|The Last Supper|AD 30 or 33|D|cup|Matt 26:17-46; Mark 14:12-42; Luke 22:7-46; John 13:1-17:26|Luke 22:20|At Passover Jesus gives the bread and the cup of the new testament in his blood.|
crucifixion|9|The crucifixion|AD 30 or 33|D|veil|Matt 27:1-66; Mark 15:1-47; Luke 23:1-56; John 18:1-19:42|John 19:30|Jesus is condemned under Pilate, crucified, and buried in Joseph’s tomb.|Both years fit a Friday near Passover under Pilate. Scholars are split.
resurrection|9|The resurrection|AD 30 or 33|D|tomb|Matt 28:1-20; Mark 16:1-20; Luke 24:1-49; John 20:1-21:25; 1 Cor 15:1-8|Matt 28:6|On the first day of the week the tomb is empty, and the risen Lord appears to many.|
ascension|10|The ascension|AD 30 or 33|D|star|Luke 24:50-53; Acts 1:1-14|Acts 1:8|After forty days Jesus is taken up, promising the Spirit and sending out his witnesses.|
pentecost|10|Pentecost|AD 30 or 33|D|fire|Acts 2:1-47|Acts 2:38|The Spirit comes, Peter preaches, and about three thousand are baptized.|
stephen|10|Stephen stoned|About AD 31 to 34|A|walls|Acts 6:8-8:3|Acts 7:59|The first martyr dies praying for his killers while Saul looks on.|
damascus|10|Saul meets Christ|About AD 33 to 36|A|road|Acts 9:1-31; Gal 1:11-24|Acts 9:15|The persecutor is struck down on the road to Damascus and becomes an apostle to the Gentiles.|
cornelius|10|The gospel reaches Cornelius|About AD 38 to 40|A|gate|Acts 10:1-11:18|Acts 10:43|Peter preaches to a Roman centurion, and the Spirit falls on Gentiles.|
journeyone|10|Paul’s first journey|About AD 46 to 48|A|ship|Acts 13:1-14:28|Acts 13:47|Paul and Barnabas go to Cyprus and southern Galatia.|
council|10|The Jerusalem council|About AD 49|A|scroll|Acts 15:1-35|Acts 15:11|The apostles and elders agree that Gentiles are saved by grace without the yoke of the law.|
philippi|10|Paul in Philippi and Athens|About AD 50|A|gate|Acts 16:1-17:34|Acts 16:31|The gospel enters Europe. A jailer believes, and Paul preaches at Mars’ hill.|
corinth|10|Paul in Corinth|About AD 50 to 52|F|road|Acts 18:1-17|Acts 18:9|Paul stays eighteen months.|One of the firmest dates in Paul’s life: an inscription at Delphi puts Gallio (Acts 18:12) in office about AD 51 to 52.
romans|10|Paul writes to Rome|About AD 57|A|scroll|Rom 1:1-16:27|Rom 1:16|Before going to Jerusalem, Paul sets out the gospel to a church he has not yet visited.|
torome|10|Paul taken to Rome|About AD 59 to 62|A|ship|Acts 27:1-28:31; Eph 1:1-6:24; Phil 1:1-4:23; Col 1:1-4:18|Phil 1:21|After shipwreck on Malta, Paul spends two years under guard. Ephesians, Philippians and Colossians are traditionally placed here.|
paulend|10|Paul’s last letter|About AD 64 to 67|A|scroll|2 Tim 1:1-4:22|2 Tim 4:7|Expecting death, Paul charges Timothy to preach the word.|
ad70|10|Rome destroys the temple|AD 70|F|fire|Matt 24:1-2; Luke 21:5-24|Luke 21:6|Titus takes Jerusalem, about forty years after Jesus said no stone would be left on another.|From history outside the Bible.
patmos|10|John on Patmos|About AD 95|D|star|Rev 1:1-20; Rev 5:1-14|Rev 5:9|Exiled on an island, John sees the risen Christ and the Lamb worshipped.|A minority date it before AD 70.
return|11|Christ returns|No date given|U|star|Matt 24:29-51; Acts 1:11; 1 Thess 4:13-18; 1 Cor 15:20-58|1 Thess 4:16|The Lord descends and the dead are raised. Matthew 24:36 says no man knows the day.|Christians differ on the order of events around the millennium, so this timeline does not place it.
newearth|11|New heaven and new earth|No date given|U|city|Rev 21:1-22:21|Rev 21:4|God dwells with his people, and there is no more death.|`;

// Each step: [event, verse that carries the link, why]. "stated" marks links the Bible itself draws.
const THREADS = [
  { id: 'lamb', name: 'The lamb', about: 'A substitute dies so that others live.', steps: [
    ['moriah', 'Gen 22:8', 'God provides a ram in Isaac’s place.'], ['passover', 'Exod 12:13', 'The blood of a lamb covers Israel’s houses.'], ['servant', 'Isa 53:7', 'The servant is brought as a lamb to the slaughter.'], ['baptism', 'John 1:29', 'John names Jesus the Lamb of God.', 1], ['crucifixion', '1 Cor 5:7', 'Paul calls Christ our passover.', 1], ['patmos', 'Rev 5:9', 'The slain Lamb is worshipped.', 1]] },
  { id: 'seed', name: 'The promised seed', about: 'One line of offspring, from Eden to Bethlehem.', steps: [
    ['fall', 'Gen 3:15', 'The woman’s seed will bruise the serpent’s head.'], ['moriah', 'Gen 22:18', 'All nations will be blessed in Abraham’s seed. Galatians 3:16 says this seed is Christ.', 1], ['davidcov', '2 Sam 7:12', 'God will set up David’s seed after him.'], ['immanuel', 'Isa 7:14', 'A virgin will bear a son. Matthew 1:23 quotes it.', 1], ['birth', 'Matt 1:1', 'Matthew opens with the son of David, the son of Abraham.', 1]] },
  { id: 'dwelling', name: 'God with his people', about: 'Where God dwells, from a garden to a city.', steps: [
    ['fall', 'Gen 3:24', 'Man is driven from the garden.'], ['tabernacle', 'Exod 40:34', 'God’s glory fills the tabernacle.'], ['templeone', '1 Kgs 8:11', 'God’s glory fills the temple.'], ['fallj', '2 Kgs 25:9', 'The house is burned.'], ['templetwo', 'Hag 2:9', 'The latter house is promised greater glory.'], ['birth', 'John 1:14', 'The Word dwelt among us.'], ['pentecost', 'Acts 2:4', 'The Spirit fills believers. 1 Corinthians 3:16 calls the church God’s temple.'], ['newearth', 'Rev 21:3', 'The tabernacle of God is with men.', 1]] },
  { id: 'covenants', name: 'The covenants', about: 'God binds himself by promise, again and again.', steps: [
    ['flood', 'Gen 9:11', 'With Noah: never again a flood to destroy the earth.'], ['covenant', 'Gen 15:18', 'With Abram: offspring and land.'], ['sinai', 'Exod 24:8', 'With Israel: sealed in blood.'], ['davidcov', '2 Sam 7:16', 'With David: a throne for ever.'], ['newcov', 'Jer 31:31', 'A new covenant is promised.'], ['supper', 'Luke 22:20', 'Jesus gives the cup of the new testament in his blood. Hebrews 8 quotes Jeremiah 31 at length.', 1]] },
  { id: 'exilethread', name: 'Exile and return', about: 'What Moses warned of, and how God brought them back.', steps: [
    ['deut', 'Deut 28:64', 'Moses warns that disobedience will scatter Israel.'], ['samaria', '2 Kgs 17:6', 'The north is carried to Assyria.'], ['fallj', '2 Kgs 25:21', 'Judah is carried to Babylon.'], ['cyrus', 'Ezra 1:1', 'Cyrus fulfils the word spoken by Jeremiah.', 1], ['nehemiah', 'Neh 1:8', 'Nehemiah prays Moses’ own words back to God.', 1]] }
];

const STARTERS = [['Ps 1:1-6', 'Two ways to live'], ['Ps 23:1-6', 'The LORD is my shepherd'], ['Rom 8:28-39', 'Nothing can separate us'], ['Eph 2:1-10', 'By grace through faith'], ['John 1:1-14', 'The Word made flesh'], ['Isa 53:1-12', 'The suffering servant'], ['Phil 2:5-11', 'The mind of Christ'], ['Deut 6:4-9', 'Hear, O Israel']];

// Titles for the parts of well-known passages, by the verse each part starts at.
const PARTS = { '18.1.1': 'The blessed man', '18.1.4': 'The ungodly', '18.23.1': 'The LORD my shepherd', '18.23.5': 'The LORD my host', '44.8.28': 'God’s purpose, start to finish', '44.8.31': 'Who can be against us?', '44.8.35': 'Nothing can separate us', '48.2.1': 'Dead in sins', '48.2.4': 'Made alive with Christ', '48.2.8': 'By grace, for good works', '42.1.1': 'The Word, life and light', '42.1.6': 'John the witness', '42.1.9': 'Refused and received', '42.1.14': 'The Word made flesh', '22.53.1': 'Despised', '22.53.4': 'Wounded for us', '22.53.7': 'Silent to the grave', '22.53.10': 'Satisfied and exalted', '49.2.5': 'He humbled himself', '49.2.9': 'God exalted him', '4.6.4': 'Love the LORD', '4.6.6': 'Keep his words always' };

const ALIAS = { gn: 0, ge: 0, ex: 1, exo: 1, lv: 2, nm: 3, nu: 3, dt: 4, jos: 5, jdg: 6, jgs: 6, rth: 7, '1sm': 8, '2sm': 9, '1ki': 10, '2ki': 11, '1kgs': 10, '2kgs': 11, jb: 17, ps: 18, psalm: 18, pss: 18, pr: 19, prv: 19, ec: 20, songs: 21, sos: 21, songofsongs: 21, canticles: 21, is: 22, jr: 23, ezk: 25, eze: 25, dn: 26, ob: 30, jon: 31, mi: 32, hb: 34, zec: 37, mt: 39, mk: 40, mr: 40, lk: 41, jn: 42, jhn: 42, joh: 42, ac: 43, ro: 44, rm: 44, '1co': 45, '2co': 46, ga: 47, ep: 48, ph: 49, php: 49, phil: 49, cl: 50, '1th': 51, '2th': 52, '1ti': 53, '2ti': 54, '1tm': 53, '2tm': 54, ti: 55, phm: 56, phlm: 56, philem: 56, jas: 58, jam: 58, jm: 58, '1pt': 59, '2pt': 60, '1jn': 61, '2jn': 62, '3jn': 63, jud: 64, rv: 65, re: 65 };

function findBook(s) {
  s = s.toLowerCase().replace(/^(iii|third|3rd)\s+/, '3').replace(/^(ii|second|2nd)\s+/, '2').replace(/^(i|first|1st)\s+/, '1').replace(/[^a-z0-9]/g, '');
  if (!s) return -1;
  const k = b => b.toLowerCase().replace(/ /g, '');
  let i = BOOKS.findIndex(b => k(b.name) === s || k(b.ab) === s);
  if (i < 0 && s in ALIAS) i = ALIAS[s];
  if (i < 0 && s.length > 1) i = BOOKS.findIndex(b => k(b.name).startsWith(s));
  return i;
}
// "Rom 8:28-39", "Gen 1:1-2:3", "Psalm 23", "Jude 3" -> {b, c1, v1, c2, v2} (v null = whole chapter)
function parseRef(t) {
  const m = t.trim().replace(/[\u2013\u2014]/g, '-').match(/^((?:[1-3]|i{1,3}|first|second|third)?\s*[a-z][a-z .]*?)\.?\s*(\d+)(?:\s*[:.]\s*(\d+))?(?:\s*-\s*(\d+)(?:\s*:\s*(\d+))?)?$/i);
  if (!m) return null;
  const b = findBook(m[1]); if (b < 0) return null;
  let [c1, v1, x, y] = [m[2], m[3], m[4], m[5]].map(n => n ? +n : null);
  if (BOOKS[b].ch === 1 && v1 == null) { v1 = c1; c1 = 1; }
  if (c1 < 1 || c1 > BOOKS[b].ch || v1 === 0) return null;
  if (v1 == null) return x ? null : { b, c1, v1: null, c2: c1, v2: null };
  return { b, c1, v1, c2: y ? x : c1, v2: y || x || v1 };
}
const EVENTS = EVENT_SRC.split('\n').map((l, i) => { const p = l.split('|'); return { i, id: p[0], era: +p[1], name: p[2], date: p[3], cert: p[4], art: p[5], refs: p[6] ? p[6].split('; ') : [], key: p[7], text: p[8], note: p[9] || '' }; });
EVENTS.forEach(e => { e.spans = e.refs.map(parseRef); });

// Books laid under the events: era | row (s = tells the story, w = comes from or speaks to that time) | label | books | first event | last event | note
const SPANS = `0|s|Genesis 1–11|0|creation|babel|From creation to the scattering of the nations.
1|s|Genesis 12–50|0|call|egypt|Abraham, Isaac, Jacob and Joseph.
1|w|Job|17|covenant|bethel|Its place here is a guess. The book gives no date, but Job’s way of life looks like the patriarchs’.
2|s|Exodus|1|moses|tabernacle|Slavery in Egypt to the tabernacle at Sinai.
2|s|Leviticus|2|tabernacle|tabernacle|Laws given at Sinai while Israel camped there.
2|s|Numbers|3|spies|deut|From Sinai through forty years in the wilderness.
2|s|Deuteronomy|4|deut|deut|Moses’ last speeches on the plains of Moab.
2|w|Psalm 90|18|spies|deut|Its title calls it a prayer of Moses the man of God.
3|s|Joshua|5|jericho|shechem|Entering and dividing the land.
3|s|Judges|6|deborah|ruth|A cycle of sin, oppression and rescue.
3|s|Ruth|7|ruth|ruth|Set in the days when the judges ruled (Ruth 1:1).
3|s|1 Samuel 1–7|8|samuel|samuel|Samuel, the last judge.
4|s|1 Samuel 8–31|8|saul|goliath|Saul’s reign and David’s rise.
4|s|2 Samuel|9|jerusalem|bathsheba|David’s reign.
4|s|1 Kings 1–11|10|templeone|templeone|Solomon’s reign.
4|s|1 Chronicles 10–29|12|jerusalem|bathsheba|David’s reign retold, with weight on worship and the temple.
4|s|2 Chronicles 1–9|13|templeone|templeone|Solomon’s reign retold.
4|w|Psalms|18|goliath|templeone|Many psalms are titled as David’s. Others are earlier or much later.
4|w|Proverbs, Ecclesiastes, Song of Solomon|19,20,21|templeone|templeone|All three are traditionally tied to Solomon.
5|s|1 Kings 12–22|10|split|carmel|From the division to the death of Ahab.
5|s|2 Kings 1–17|11|elisha|samaria|Elisha to the fall of the north.
5|s|2 Chronicles 10–28|13|split|samaria|The same years, told from Judah.
5|w|Joel|28|elisha|elisha|Its place here is uncertain. Proposals run from the 800s to the 400s BC.
5|w|Jonah, Amos|31,29|jonah|jonah|Both belong to the time of Jeroboam II.
5|w|Hosea|27|jonah|samaria|Preached to the north in its last decades.
5|w|Isaiah 1–12|22|isaiah|immanuel|Isaiah’s early ministry in Jerusalem.
5|w|Micah|32|immanuel|samaria|Preached in Judah alongside Isaiah.
6|s|2 Kings 18–25|11|sennacherib|fallj|Hezekiah to the fall of Jerusalem.
6|s|2 Chronicles 29–36|13|sennacherib|fallj|The same years, with weight on reform and worship.
6|w|Isaiah 36–66|22|sennacherib|servant|Chapters 36 to 39 tell of Sennacherib. The date of chapters 40 to 66 is debated.
6|w|Nahum, Zephaniah|33,35|josiah|josiah|Warnings to Nineveh and to Judah, near Josiah’s time.
6|w|Jeremiah|23|josiah|fallj|About forty years of preaching before and after the fall.
6|w|Habakkuk|34|newcov|newcov|Written as Babylon rose, a little before this.
6|w|Lamentations, Obadiah|24,30|fallj|fallj|Grief over Jerusalem, and judgment on Edom. Obadiah’s date is debated.
7|s|Daniel 1–6|26|daniel|lions|Daniel and his friends at court.
7|s|Ezra 1–6|14|cyrus|templetwo|The return and the second temple.
7|s|Esther|16|esther|esther|Jews who stayed in Persia.
7|s|Ezra 7–10|14|ezra|ezra|Ezra’s own return.
7|s|Nehemiah|15|nehemiah|nehemiah|The wall and the renewed covenant.
7|w|Ezekiel|25|ezekiel|furnace|Preached among the exiles in Babylon.
7|w|Daniel 7–12|26|lions|cyrus|Daniel’s visions, dated in the book from Belshazzar to Cyrus.
7|w|Haggai, Zechariah|36,37|templetwo|templetwo|Urged the people to finish the temple, beginning in 520 BC.
7|w|1 and 2 Chronicles|12,13|nehemiah|nehemiah|Written about this time, though they tell of earlier years.
7|w|Malachi|38|malachi|malachi|The last of the Old Testament prophets.
8|w|Daniel 8 and 11|26|alexander|maccabees|Visions that name Grecia (Daniel 8:21) and are widely read as reaching Antiochus.
9|s|Matthew|39|birth|resurrection|Shows Jesus as the promised Christ and King.
9|s|Luke|41|birth|resurrection|An orderly account from eyewitnesses (Luke 1:1-4).
9|s|Mark|40|baptism|resurrection|Fast-moving, opening with John the Baptist.
9|s|John|42|baptism|resurrection|Written that you might believe (John 20:31).
10|s|Acts|43|ascension|torome|From Jerusalem to Rome.
10|w|Galatians|47|journeyone|council|Placed here on the early date. Some put it in the 50s AD.
10|w|James|58|council|council|Possibly one of the earliest letters. The date is debated.
10|w|1 and 2 Thessalonians|51,52|corinth|corinth|Written during Paul’s stay in Corinth.
10|w|1 and 2 Corinthians, Romans|45,46,44|romans|romans|Written within about two years, on Paul’s third journey.
10|w|Ephesians, Philippians, Colossians, Philemon|48,49,50,56|torome|torome|Letters from prison, traditionally in Rome.
10|w|1 and 2 Timothy, Titus|53,54,55|paulend|paulend|Letters to Paul’s helpers, late in his life.
10|w|1 and 2 Peter|59,60|paulend|paulend|Traditionally written shortly before Peter’s death in Rome.
10|w|Hebrews, Jude|57,64|ad70|ad70|Hebrews is probably before AD 70. Jude’s date is uncertain.
10|w|1, 2 and 3 John, Revelation|61,62,63,65|patmos|patmos|Usually placed late in the first century.
11|w|Matthew 24, 1 Corinthians 15, 1 Thessalonians 4|39,45,51|return|return|Jesus and Paul speak of his coming and the resurrection.
11|w|Revelation 21–22|65|newearth|newearth|The new Jerusalem comes down from God.`.split('\n').map((l, i) => { const p = l.split('|'); return { i, era: +p[0], row: p[1], name: p[2], books: p[3].split(',').map(Number), from: p[4], to: p[5], note: p[6] }; });
