// Jahr|Interpret|Titel|Genre (p Pop, r Rock, h Hip-Hop, d Dance & Disco; g = deutschsprachig)
const SONGS = `
1958|Chuck Berry|Johnny B. Goode|p
1960|Elvis Presley|It's Now or Never|p
1961|Ben E. King|Stand by Me|p
1963|The Ronettes|Be My Baby|p
1964|The Kinks|You Really Got Me|r
1964|Roy Orbison|Oh, Pretty Woman|p
1965|The Rolling Stones|Satisfaction|r
1965|The Who|My Generation|r
1965|The Beatles|Yesterday|p
1966|The Beach Boys|Good Vibrations|p
1967|Louis Armstrong|What a Wonderful World|p
1967|The Doors|Light My Fire|r
1967|The Jimi Hendrix Experience|Purple Haze|r
1968|The Beatles|Hey Jude|p
1968|Steppenwolf|Born to Be Wild|r
1969|David Bowie|Space Oddity|p
1969|Creedence Clearwater Revival|Bad Moon Rising|r
1969|Led Zeppelin|Whole Lotta Love|r
1970|The Jackson 5|I Want You Back|p
1970|Black Sabbath|Paranoid|r
1970|Simon & Garfunkel|Bridge over Troubled Water|p
1970|Free|All Right Now|r
1971|John Lennon|Imagine|p
1971|Led Zeppelin|Black Dog|r
1971|The Rolling Stones|Brown Sugar|r
1972|Stevie Wonder|Superstition|p
1972|Deep Purple|Smoke on the Water|r
1972|Alice Cooper|School's Out|r
1973|Roy Black|Schön ist es auf der Welt zu sein|pg
1973|ABBA|Ring Ring|p
1974|ABBA|Waterloo|p
1974|Lynyrd Skynyrd|Sweet Home Alabama|r
1975|Queen|Bohemian Rhapsody|r
1975|Udo Jürgens|Griechischer Wein|pg
1975|Kiss|Rock and Roll All Nite|r
1976|Boney M.|Daddy Cool|d
1976|Eagles|Hotel California|r
1976|ABBA|Dancing Queen|p
1976|Status Quo|Rockin' All Over The World|r
1976|Boston|More Than a Feeling|r
1977|Bee Gees|Stayin' Alive|d
1977|Donna Summer|I Feel Love|d
1977|Queen|We Will Rock You|r
1978|Village People|Y.M.C.A.|d
1978|Chic|Le Freak|d
1978|Gloria Gaynor|I Will Survive|d
1978|Earth, Wind & Fire|September|d
1979|Michael Jackson|Don't Stop 'Til You Get Enough|d
1979|Sugarhill Gang|Rapper's Delight|h
1979|Pink Floyd|Another Brick in the Wall|r
1979|Queen|Don't Stop Me Now|r
1979|Kiss|I Was Made for Lovin' You|r
1979|AC/DC|Highway to Hell|r
1980|AC/DC|Back in Black|r
1980|Kool & The Gang|Celebration|d
1980|Motörhead|Ace of Spades|r
1980|AC/DC|You Shook Me All Night Long|r
1981|Soft Cell|Tainted Love|p
1981|Trio|Da Da Da|pg
1981|Journey|Don't Stop Believin'|r
1982|Nena|99 Luftballons|pg
1982|Toto|Africa|p
1982|Survivor|Eye of the Tiger|r
1982|Grandmaster Flash|The Message|h
1982|Michael Jackson|Billie Jean|p
1982|Iron Maiden|Run to the Hills|r
1983|The Police|Every Breath You Take|p
1983|Eurythmics|Sweet Dreams|p
1983|Peter Schilling|Major Tom|pg
1983|Cyndi Lauper|Girls Just Want to Have Fun|p
1983|ZZ Top|Gimme All Your Lovin'|r
1984|Wham!|Last Christmas|p
1984|Alphaville|Forever Young|p
1984|Herbert Grönemeyer|Männer|pg
1984|Bruce Springsteen|Dancing in the Dark|r
1984|Tina Turner|What's Love Got to Do with It|p
1984|Van Halen|Jump|r
1984|Twisted Sister|We're Not Gonna Take It|r
1984|Scorpions|Rock You Like a Hurricane|r
1984|Foreigner|I Want to Know What Love Is|r
1985|a-ha|Take On Me|p
1985|Falco|Rock Me Amadeus|pg
1985|Tears For Fears|Everybody Wants to Rule the World|p
1986|Europe|The Final Countdown|r
1986|Run-DMC|Walk This Way|h
1986|Bon Jovi|Livin' on a Prayer|r
1986|Falco|Jeanny|pg
1986|Bon Jovi|You Give Love a Bad Name|r
1987|Rick Astley|Never Gonna Give You Up|p
1987|Whitney Houston|I Wanna Dance with Somebody|d
1987|Guns N' Roses|Sweet Child O' Mine|r
1987|Whitesnake|Here I Go Again|r
1987|Def Leppard|Pour Some Sugar on Me|r
1987|Guns N' Roses|Welcome to the Jungle|r
1987|U2|With or Without You|r
1988|Bobby McFerrin|Don't Worry Be Happy|p
1988|Die Ärzte|Westerland|rg
1988|Guns N' Roses|Paradise City|r
1989|Madonna|Like a Prayer|p
1989|Technotronic|Pump Up the Jam|d
1989|Roxette|The Look|p
1989|Aerosmith|Love in an Elevator|r
1990|Vanilla Ice|Ice Ice Baby|h
1990|MC Hammer|U Can't Touch This|h
1990|Matthias Reim|Verdammt, ich lieb' dich|pg
1990|Snap!|The Power|d
1990|Scorpions|Wind of Change|r
1991|Nirvana|Smells Like Teen Spirit|r
1991|Metallica|Enter Sandman|r
1991|R.E.M.|Losing My Religion|p
1991|Guns N' Roses|November Rain|r
1991|Red Hot Chili Peppers|Under the Bridge|r
1991|Pearl Jam|Alive|r
1992|Die Fantastischen Vier|Die da|hg
1992|House of Pain|Jump Around|h
1992|Snap!|Rhythm Is a Dancer|d
1992|Whitney Houston|I Will Always Love You|p
1992|Bon Jovi|Keep the Faith|r
1992|Metallica|Nothing Else Matters|r
1993|Haddaway|What Is Love|d
1993|4 Non Blondes|What's Up|p
1993|Die Prinzen|Alles nur geklaut|pg
1993|Ace of Base|All That She Wants|p
1994|Mariah Carey|All I Want for Christmas Is You|p
1994|The Cranberries|Zombie|p
1994|Warren G|Regulate|h
1994|Corona|The Rhythm of the Night|d
1994|Green Day|Basket Case|r
1995|Coolio|Gangsta's Paradise|h
1995|Oasis|Wonderwall|p
1995|Scatman John|Scatman|d
1996|Spice Girls|Wannabe|p
1996|Los Del Rio|Macarena|d
1996|Fugees|Killing Me Softly With His Song|h
1996|Tic Tac Toe|Verpiss dich|pg
1996|Backstreet Boys|Everybody|p
1996|No Doubt|Don't Speak|p
1996|Metallica|Until It Sleeps|r
1997|Aqua|Barbie Girl|p
1997|Blur|Song 2|p
1997|Will Smith|Men In Black|h
1997|Elton John|Candle in the Wind|p
1997|The Verve|Bitter Sweet Symphony|p
1997|Foo Fighters|Everlong|r
1997|Green Day|Good Riddance|r
1998|Cher|Believe|d
1998|The Offspring|Pretty Fly|r
1998|Britney Spears|...Baby One More Time|p
1999|Lou Bega|Mambo No. 5|p
1999|Eiffel 65|Blue|d
1999|Eminem|My Name Is|h
1999|Red Hot Chili Peppers|Californication|r
1999|Absolute Beginner|Liebes Lied|hg
1999|Santana|Smooth|p
1999|Christina Aguilera|Genie in a Bottle|p
2000|Anton feat. DJ Ötzi|Anton aus Tirol|pg
2000|Britney Spears|Oops!... I Did It Again|p
2000|OutKast|Ms. Jackson|h
2000|Linkin Park|In the End|r
2000|Bon Jovi|It's My Life|r
2000|Nickelback|How You Remind Me|r
2000|Linkin Park|One Step Closer|r
2001|Kylie Minogue|Can't Get You Out of My Head|d
2001|Daft Punk|One More Time|d
2001|Shakira|Whenever, Wherever|p
2002|Eminem|Lose Yourself|h
2002|Nelly|Hot In Herre|h
2002|Herbert Grönemeyer|Mensch|pg
2002|Avril Lavigne|Complicated|p
2002|Foo Fighters|All My Life|r
2003|OutKast|Hey Ya!|p
2003|The White Stripes|Seven Nation Army|r
2003|50 Cent|In da Club|h
2003|Wir sind Helden|Denkmal|g
2003|Beyoncé|Crazy in Love|p
2004|Juli|Perfekte Welle|g
2004|Green Day|American Idiot|r
2004|Snoop Dogg|Drop It Like It's Hot|h
2004|Usher|Yeah!|h
2004|O-Zone|Dragostea din tei|d
2004|Velvet Revolver|Slither|r
2005|Tokio Hotel|Durch den Monsun|g
2005|Gorillaz|Feel Good Inc.|h
2005|The Killers|Mr. Brightside|p
2005|Gorillaz|DARE|d
2006|Gnarls Barkley|Crazy|p
2006|Sportfreunde Stiller|54, 74, 90, 2006|g
2006|Shakira|Hips Don't Lie|p
2006|Red Hot Chili Peppers|Dani California|r
2007|Rihanna|Umbrella|p
2007|Kanye West|Stronger|h
2007|Timbaland|Apologize|p
2007|Foo Fighters|The Pretender|r
2008|Peter Fox|Haus am See|hg
2008|Katy Perry|I Kissed a Girl|p
2008|Kings of Leon|Sex on Fire|p
2008|Coldplay|Viva la Vida|p
2008|AC/DC|Rock 'n' Roll Train|r
2008|Metallica|The Day That Never Comes|r
2009|The Black Eyed Peas|I Gotta Feeling|d
2009|Lady Gaga|Poker Face|p
2009|Jay-Z|Empire State Of Mind|h
2009|Green Day|21 Guns|r
2010|Lena|Satellite|p
2010|Yolanda Be Cool|We No Speak Americano|d
2010|Unheilig|Geboren um zu leben|g
2010|Shakira|Waka Waka|p
2010|Linkin Park|Waiting for the End|r
2011|Adele|Rolling in the Deep|p
2011|Avicii|Levels|d
2011|Foo Fighters|Walk|r
2011|Casper|So perfekt|hg
2011|LMFAO|Party Rock Anthem|d
2011|Gotye|Somebody That I Used to Know|p
2011|Red Hot Chili Peppers|The Adventures of Rain Dance Maggie|r
2012|PSY|Gangnam Style|p
2012|Macklemore|Thrift Shop|h
2012|Die Toten Hosen|Tage wie diese|rg
2012|Cro|Easy|hg
2012|Carly Rae Jepsen|Call Me Maybe|p
2012|Muse|Madness|r
2013|Pharrell Williams|Happy|p
2013|Helene Fischer|Atemlos durch die Nacht|pg
2013|Arctic Monkeys|Do I Wanna Know?|p
2013|Avicii|Wake Me Up|d
2013|Passenger|Let Her Go|p
2013|Bon Jovi|Because We Can|r
2014|Mark Ronson|Uptown Funk|p
2014|Mark Forster|Au revoir|pg
2014|Taylor Swift|Shake It Off|p
2014|AC/DC|Play Ball|r
2014|Foo Fighters|Something from Nothing|r
2015|Namika|Lieblingsmensch|pg
2015|Major Lazer|Lean On|d
2015|Twenty One Pilots|Stressed Out|p
2015|Adele|Hello|p
2015|Justin Bieber|Sorry|p
2015|Iron Maiden|Speed of Light|r
2016|The Chainsmokers|Closer|d
2016|Drake|One Dance|h
2016|AnnenMayKantereit|Pocahontas|g
2016|Sia|Cheap Thrills|p
2016|Metallica|Hardwired|r
2017|Ed Sheeran|Shape of You|p
2017|Kendrick Lamar|HUMBLE.|h
2017|Imagine Dragons|Believer|p
2017|Luis Fonsi|Despacito|p
2017|Camila Cabello|Havana|p
2017|Foo Fighters|Run|r
2017|Linkin Park|Heavy|r
2018|Lady Gaga|Shallow|p
2018|Travis Scott|SICKO MODE|h
2018|Capital Bra|One Night Stand|hg
2018|Post Malone|Better Now|h
2018|Muse|Pressure|r
2019|The Weeknd|Blinding Lights|p
2019|Apache 207|Roller|hg
2019|Tones And I|Dance Monkey|d
2019|Lil Nas X|Old Town Road|h
2019|Billie Eilish|bad guy|p
2020|Dua Lipa|Levitating|d
2020|Cardi B|WAP|h
2020|Måneskin|Zitti e buoni|p
2020|Master KG|Jerusalema|d
2020|AC/DC|Shot in the Dark|r
2020|Bon Jovi|Limitless|r
2020|Foo Fighters|Shame Shame|r
2020|Green Day|Oh Yeah!|r
2021|The Kid LAROI|Stay|p
2021|Olivia Rodrigo|good 4 u|p
2021|Lil Nas X|INDUSTRY BABY|h
2021|Ed Sheeran|Bad Habits|p
2021|Iron Maiden|The Writing on the Wall|r
2021|Guns N' Roses|Absurd|r
2022|Harry Styles|As It Was|p
2022|Nina Chuba|Wildberry Lillet|hg
2022|David Guetta|I'm Good|d
2022|Lizzo|About Damn Time|d
2022|Red Hot Chili Peppers|Black Summer|r
2022|Muse|Won't Stand Down|r
2023|Miley Cyrus|Flowers|p
2023|Udo Lindenberg|Komet|pg
2023|Doja Cat|Paint The Town Red|h
2023|Metallica|Lux Æterna|r
2023|The Rolling Stones|Angry|r
2023|Foo Fighters|Rescued|r
2024|Sabrina Carpenter|Espresso|p
2024|Kendrick Lamar|Not Like Us|h
2024|Linkin Park|The Emptiness Machine|r
2024|Green Day|The American Dream Is Killing Me|r
2024|Pearl Jam|Dark Matter|r`.trim().split('\n').map(l => { const [y, a, t, g] = l.split('|'); return { y: +y, a, t, g }; });

// Auswahl in der Lobby: Jahrzehnt und Genre werden kombiniert, leer heißt alles
const DECADES = { alt: ['60er & 70er', s => s.y < 1980], 80: ['80er', s => s.y >= 1980 && s.y < 1990], 90: ['90er', s => s.y >= 1990 && s.y < 2000],
  '00': ['2000er', s => s.y >= 2000 && s.y < 2010], 10: ['2010er', s => s.y >= 2010 && s.y < 2020], 20: ['2020er', s => s.y >= 2020] };
const GENRES = { p: 'Pop', r: 'Rock', h: 'Hip-Hop', d: 'Dance', g: 'Deutsch' };
const songPool = cats => {
  const dec = cats.filter(c => DECADES[c]), gen = cats.filter(c => GENRES[c]);
  return SONGS.filter(s => (!dec.length || dec.some(c => DECADES[c][1](s))) && (!gen.length || gen.some(c => s.g.includes(c))));
};

// Für „Rock“ im ganzen Katalog wird gezielt nach diesen Bands gesucht
const ROCK_BANDS = ['Velvet Revolver', 'Pearl Jam', 'Muse', 'AC/DC', 'Aerosmith', 'Alice Cooper', 'Black Sabbath', 'Bon Jovi', 'Boston', 'Bruce Springsteen', 'Creedence Clearwater Revival', 'Deep Purple', 'Def Leppard', 'Die Toten Hosen', 'Die Ärzte', 'Eagles', 'Europe', 'Foo Fighters', 'Foreigner', 'Free', 'Green Day', 'Guns N\' Roses', 'Iron Maiden', 'Journey', 'Kiss', 'Led Zeppelin', 'Linkin Park', 'Lynyrd Skynyrd', 'Metallica', 'Motörhead', 'Nickelback', 'Nirvana', 'Pink Floyd', 'Queen', 'Red Hot Chili Peppers', 'Scorpions', 'Status Quo', 'Steppenwolf', 'Survivor', 'The Doors', 'The Jimi Hendrix Experience', 'The Kinks', 'The Offspring', 'The Rolling Stones', 'The White Stripes', 'The Who', 'Twisted Sister', 'U2', 'Van Halen', 'Whitesnake', 'ZZ Top'];
