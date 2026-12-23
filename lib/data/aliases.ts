/** Nicknames and alternate names, keyed by canonical answer name. Applied to every prompt. */
const A = (s: string) => s.split("|");

export const PEOPLE: Record<string, string[]> = {
  "Tom Brady": A("TB12|The GOAT"), "Patrick Mahomes": A("Pat Mahomes|Patrick Mahomes II|Mahomes II"), "Lamar Jackson": A("Lamar|LJ8"),
  "Dak Prescott": A("Dak"), "Tua Tagovailoa": A("Tua"), "Saquon Barkley": A("Saquon"), "Ben Roethlisberger": A("Big Ben"),
  "Robert Griffin III": A("RG3|RGIII|RG III"), "Michael Vick": A("Mike Vick"), "Mitchell Trubisky": A("Mitch Trubisky"),
  "Calvin Johnson": A("Megatron"), "Marshawn Lynch": A("Beast Mode"), "Adrian Peterson": A("All Day|Purple Jesus"),
  "LaDainian Tomlinson": A("LT|L.T.|Ladanian Tomlinson|Ladainian Tomlinson"), "Lawrence Taylor": A("LT|L.T."), "Christian McCaffrey": A("CMC"),
  "Rob Gronkowski": A("Gronk|Robert Gronkowski"), "Odell Beckham Jr.": A("OBJ|Odell Beckham"), "Chad Johnson": A("Ochocinco"),
  "Amon-Ra St. Brown": A("Amon Ra|ARSB|Saint Brown|Amon-Ra Saint Brown"), "Jaxon Smith-Njigba": A("JSN"), "Puka Nacua": A("Puka"),
  "Jason Pierre-Paul": A("JPP"), "T.J. Watt": A("TJ Watt"), "J.J. Watt": A("JJ Watt"), "Sebastian Janikowski": A("Sea Bass|Seabass"),
  "Darren McFadden": A("Run DMC"), "Maurice Jones-Drew": A("MJD|Jones Drew"), "BenJarvus Green-Ellis": A("Law Firm"), "Jerome Bettis": A("The Bus"),
  "Julio Jones": A("Quintorris Jones"), "Kenneth Walker III": A("Ken Walker|K9|KW3"), "Jimmy Garoppolo": A("Jimmy G"),
  "Colin Kaepernick": A("Kap|Kaep"), "Johnny Manziel": A("Johnny Football"), "Ryan Fitzpatrick": A("Fitzmagic|Fitz"),
  "Jameis Winston": A("Jameis|Famous Jameis"), "Peyton Manning": A("The Sheriff"), "Matt Ryan": A("Matty Ice"), "Joe Montana": A("Joe Cool"),
  "Joe Namath": A("Broadway Joe"), "Doug Pederson": A("Doug Peterson"), "O.J. Simpson": A("Orenthal James Simpson|The Juice"),
  "Deion Sanders": A("Prime Time|Primetime|Deion|Coach Prime"), "Barry Sanders": A("Barry"), "Walter Payton": A("Sweetness"),
  "Reggie White": A("Minister of Defense"), "Troy Polamalu": A("Troy Polamolu"), "Matthew Stafford": A("Matt Stafford"), "Joshua Dobbs": A("Josh Dobbs"),
  "Joshua Cribbs": A("Josh Cribbs"), "Mike Green": A("Michael Green"), "Benjamin Watson": A("Ben Watson"), "Kellen Winslow II": A("Kellen Winslow Jr"),
  "Pacman Jones": A("Adam Jones"), "Darius Slay": A("Big Play Slay"), "Josh Hines-Allen": A("Josh Allen"), "Cam Ward": A("Cameron Ward"),
  "Cam Newton": A("Cameron Newton|Superman"), "Steve Smith Sr.": A("Steve Smith"), "J.C. Jackson": A("JC Jackson"), "Ka'imi Fairbairn": A("Kaimi Fairbairn"),
  "Ndamukong Suh": A("Suh"), "P.J. Walker": A("Phillip Walker"), "Dorian Thompson-Robinson": A("DTR"),
  "Trent Richardson": A("T Rich"), "Marvin Harrison Jr.": A("MHJ|Maserati Marv"), "Adrian Peterson (Bears)": A("Adrian Peterson"),
  "Patrick Surtain II": A("Pat Surtain|PS2|Patrick Surtain Jr"), "Charles Woodson": A("C Wood"), "DeVonta Smith": A("Slim Reaper"), "Bo Nix": A("Nix"),
  "Bill Belichick": A("Bill Belicheck|Bill Belichik"), "Mike Macdonald": A("Mike McDonald"), "Matt LaFleur": A("Matt Lafluer"),
  "Beanie Wells": A("Chris Wells"), "Ted Ginn Jr.": A("Ted Ginn"), "Clyde Edwards-Helaire": A("CEH"), "Brandon Aubrey": A("Butter"),
};

export const TEAMS: Record<string, string[]> = {
  "Arizona Cardinals": A("Cards|ARI|Phoenix Cardinals|St. Louis Cardinals"), "Atlanta Falcons": A("ATL"), "Baltimore Ravens": A("BAL"), "Buffalo Bills": A("BUF"),
  "Carolina Panthers": A("CAR"), "Chicago Bears": A("CHI"), "Cincinnati Bengals": A("CIN|Cincy"), "Cleveland Browns": A("CLE"), "Dallas Cowboys": A("DAL"),
  "Denver Broncos": A("DEN"), "Detroit Lions": A("DET"), "Green Bay Packers": A("GB|GNB"), "Houston Texans": A("HOU"), "Indianapolis Colts": A("IND|Indy|Baltimore Colts"),
  "Jacksonville Jaguars": A("JAX|Jags|JAC"), "Kansas City Chiefs": A("KC"), "Las Vegas Raiders": A("LV|Vegas|Oakland Raiders|Oakland|Los Angeles Raiders|LA Raiders"),
  "Los Angeles Chargers": A("LAC|San Diego Chargers|San Diego|LA Chargers|Bolts"), "Los Angeles Rams": A("LAR|LA Rams|St. Louis Rams|St. Louis|Saint Louis Rams"),
  "Miami Dolphins": A("MIA|Fins|Phins"), "Minnesota Vikings": A("MIN|Vikes"), "New England Patriots": A("NE|Pats"), "New Orleans Saints": A("NO|NOLA"),
  "New York Giants": A("NYG|NY Giants|G-Men"), "New York Jets": A("NYJ|NY Jets"), "Philadelphia Eagles": A("PHI|Philly"), "Pittsburgh Steelers": A("PIT"),
  "San Francisco 49ers": A("SF|Niners|49ers|Forty Niners|San Fran"), "Seattle Seahawks": A("SEA|Hawks"), "Tampa Bay Buccaneers": A("TB|Bucs|Tampa"),
  "Tennessee Titans": A("TEN|Houston Oilers|Oilers"), "Washington Commanders": A("WAS|WSH|Washington Redskins|Redskins|Washington Football Team|Football Team|WFT"),
};

export const COLLEGES: Record<string, string[]> = {
  USC: A("Southern California|Southern Cal|University of Southern California"), LSU: A("Louisiana State"), "Ole Miss": A("Mississippi"), Cal: A("California|Cal Berkeley|UC Berkeley|Berkeley"),
  Miami: A("Miami FL|Miami Florida|The U|University of Miami"), "Miami (OH)": A("Miami Ohio|Miami of Ohio|Miami OH"), UCF: A("Central Florida"), BYU: A("Brigham Young"),
  "NC State": A("North Carolina State|NCSU"), Pittsburgh: A("Pitt"), "North Carolina": A("UNC|Tar Heels"), "Ohio State": A("OSU|Buckeyes|The Ohio State"), "Penn State": A("PSU"),
  "Florida State": A("FSU"), "Texas A&M": A("Texas AM|TAMU|Texas A and M|Aggies"), "Virginia Tech": A("VT|Va Tech"), "Washington State": A("Wazzu|WSU|Washington St"),
  "North Dakota State": A("NDSU"), "Fresno State": A("Fresno"), Oklahoma: A("OU|Sooners"), Alabama: A("Bama|Crimson Tide"), Georgia: A("UGA|Bulldogs"), "Notre Dame": A("ND|Fighting Irish"),
  "South Carolina": A("Gamecocks"), "Boston College": A("BC"), Louisville: A("UofL"), "Texas Tech": A("TTU"), "Oklahoma State": A("OK State|Oklahoma St"), "Kansas State": A("K State|KSU"),
  "Central Michigan": A("CMU"), Vanderbilt: A("Vandy"), Missouri: A("Mizzou"), Michigan: A("Wolverines|U of M"), Texas: A("UT Austin|Longhorns"), Florida: A("UF|Gators"), Clemson: A("Tigers"),
  "Utah State": A("Utah St"), Nebraska: A("Huskers|Cornhuskers"), Tennessee: A("Vols"), Oregon: A("Ducks"), UCLA: A("Bruins"), Illinois: A("Illini"), Indiana: A("IU|Hoosiers"),
};
