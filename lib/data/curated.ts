import type { AnswerKind, Tier } from "./types";

/**
 * Hand-curated prompts. One string per tier, answers separated by commas and ordered
 * from most obvious to rarest: order sets the points inside a tier (lib/game/scoring.ts).
 * Tier 5 holds exactly one answer, the prompt's One in a Krillion.
 * `Name|alias|alias` adds accepted spellings beyond the automatic ones
 * (surname, no suffix, no punctuation — see lib/game/match.ts).
 */
export interface CuratedPrompt {
  id: string;
  category: string;
  answerKind: AnswerKind;
  text: string;
  hint?: string;
  tiers: Record<Tier, string>;
}

const SB = "Super Bowl";
const AW = "Awards";

export const CURATED: CuratedPrompt[] = [
  {
    id: "sb-winning-qb", category: SB, answerKind: "player",
    text: "Starting quarterbacks who won a Super Bowl (I–LX)",
    tiers: {
      1: "Tom Brady, Patrick Mahomes, Peyton Manning, Joe Montana, Eli Manning, Aaron Rodgers",
      2: "Ben Roethlisberger, Drew Brees, Troy Aikman, John Elway, Terry Bradshaw, Brett Favre, Russell Wilson, Jalen Hurts, Matthew Stafford",
      3: "Joe Namath, Roger Staubach, Steve Young, Kurt Warner, Joe Flacco, Nick Foles, Sam Darnold, Bart Starr, Johnny Unitas",
      4: "Trent Dilfer, Brad Johnson, Jim McMahon, Phil Simms, Joe Theismann, Bob Griese, Ken Stabler, Doug Williams, Len Dawson, Jim Plunkett, Mark Rypien",
      5: "Jeff Hostetler",
    },
  },
  {
    id: "sb-losing-qb", category: SB, answerKind: "player",
    text: "Starting quarterbacks who lost a Super Bowl (I–LX)",
    hint: "Winners count too, if they also lost one.",
    tiers: {
      1: "Tom Brady, Peyton Manning, Patrick Mahomes, Jim Kelly, Dan Marino, Matt Ryan, Jalen Hurts",
      2: "Cam Newton, Brock Purdy, Joe Burrow, Donovan McNabb, Colin Kaepernick, Drake Maye, John Elway, Jared Goff, Jimmy Garoppolo, Russell Wilson",
      3: "Ben Roethlisberger, Kurt Warner, Brett Favre, Fran Tarkenton, Steve McNair, Rex Grossman, Boomer Esiason, Roger Staubach, Drew Bledsoe",
      4: "Matt Hasselbeck, Rich Gannon, Jake Delhomme, Kerry Collins, Ron Jaworski, Neil O'Donnell, Chris Chandler, Joe Theismann, Bob Griese, Ken Anderson, Len Dawson, Craig Morton, Daryle Lamonica, Earl Morrall, Billy Kilmer, Joe Kapp, Stan Humphries, Tony Eason, Vince Ferragamo",
      5: "David Woodley",
    },
  },
  {
    id: "sb-winning-coach", category: SB, answerKind: "coach",
    text: "Head coaches who won a Super Bowl (I–LX)",
    tiers: {
      1: "Bill Belichick, Andy Reid, Vince Lombardi, Sean McVay, Pete Carroll, Mike Tomlin",
      2: "Bill Parcells, Don Shula, Tom Landry, Sean Payton, John Harbaugh, Nick Sirianni, Mike McCarthy, Tom Coughlin, John Madden",
      3: "Mike Ditka, Bill Walsh, Tony Dungy, Jon Gruden, Bill Cowher, Jimmy Johnson, Chuck Noll, Mike Macdonald, Doug Pederson, Joe Gibbs",
      4: "Bruce Arians, Mike Shanahan, Mike Holmgren, Dick Vermeil, Gary Kubiak, Barry Switzer, George Seifert, Brian Billick, Tom Flores, Hank Stram, Weeb Ewbank",
      5: "Don McCafferty",
    },
  },
  {
    id: "sb-mvp", category: SB, answerKind: "player",
    text: "Super Bowl MVPs (I–LX)",
    tiers: {
      1: "Tom Brady, Patrick Mahomes, Joe Montana, Peyton Manning, Eli Manning, Aaron Rodgers, Jalen Hurts, Drew Brees",
      2: "Von Miller, Nick Foles, Cooper Kupp, Julian Edelman, Kenneth Walker III, Jerry Rice, Emmitt Smith, Ray Lewis, Troy Aikman, John Elway, Joe Flacco",
      3: "Joe Namath, Terry Bradshaw, Kurt Warner, Steve Young, Hines Ward, Santonio Holmes, Terrell Davis, Bart Starr, Roger Staubach, Marcus Allen",
      4: "Deion Branch, Malcolm Smith, Desmond Howard, Phil Simms, Doug Williams, Franco Harris, John Riggins, Lynn Swann, Larry Csonka, Mark Rypien, Richard Dent, Len Dawson, Jim Plunkett, Fred Biletnikoff, Ottis Anderson, Larry Brown, Dexter Jackson, Randy White, Harvey Martin, Chuck Howley",
      5: "Jake Scott",
    },
  },
  {
    id: "sb-stadiums", category: "Stadiums", answerKind: "stadium",
    text: "Stadiums that have hosted a Super Bowl (I–LX)",
    hint: "Old names of the same building count.",
    tiers: {
      1: "Caesars Superdome|Superdome|Louisiana Superdome|Mercedes-Benz Superdome|New Orleans Superdome, SoFi Stadium|SoFi, MetLife Stadium|MetLife, Hard Rock Stadium|Hard Rock|Dolphin Stadium|Pro Player Stadium|Joe Robbie Stadium|Sun Life Stadium|Joe Robbie|Dolphins Stadium|Land Shark Stadium, AT&T Stadium|AT and T Stadium|ATT Stadium|AT&T|Cowboys Stadium|Jerry World",
      2: "Allegiant Stadium|Allegiant, Levi's Stadium|Levis, State Farm Stadium|State Farm|University of Phoenix Stadium, Mercedes-Benz Stadium|Mercedes Benz, U.S. Bank Stadium|US Bank, Rose Bowl",
      3: "Raymond James Stadium|Raymond James|Ray Jay, NRG Stadium|NRG|Reliant Stadium|Reliant, Lucas Oil Stadium|Lucas Oil, Ford Field, Georgia Dome, Orange Bowl|Miami Orange Bowl",
      4: "Los Angeles Memorial Coliseum|LA Coliseum|Coliseum|Memorial Coliseum|LA Memorial Coliseum, Metrodome|Hubert H. Humphrey Metrodome|Hubert Humphrey Metrodome|HHH Metrodome, Pontiac Silverdome|Silverdome, Qualcomm Stadium|Qualcomm|Jack Murphy Stadium|Jack Murphy|San Diego Stadium|SDCCU Stadium, Sun Devil Stadium|Sun Devil, EverBank Stadium|Alltel Stadium|Alltel|EverBank Field|EverBank|TIAA Bank Field|TIAA Bank Stadium|Jacksonville Municipal Stadium, Stanford Stadium, Tampa Stadium|Houlihan's Stadium|Old Sombrero|The Big Sombrero, Tulane Stadium",
      5: "Rice Stadium",
    },
  },
  {
    id: "teams-no-ring", category: "Teams", answerKind: "team",
    text: "NFL teams that have never won a Super Bowl (through LX)",
    tiers: {
      1: "Cleveland Browns, Detroit Lions, Buffalo Bills",
      2: "Minnesota Vikings, Cincinnati Bengals",
      3: "Atlanta Falcons, Los Angeles Chargers",
      4: "Jacksonville Jaguars, Houston Texans, Carolina Panthers, Tennessee Titans",
      5: "Arizona Cardinals",
    },
  },
  {
    id: "teams-ring", category: "Teams", answerKind: "team",
    text: "NFL teams that have won a Super Bowl (through LX)",
    tiers: {
      1: "New England Patriots, Kansas City Chiefs, Philadelphia Eagles, Dallas Cowboys, Pittsburgh Steelers",
      2: "San Francisco 49ers, Green Bay Packers, Seattle Seahawks, New York Giants",
      3: "Los Angeles Rams, Tampa Bay Buccaneers, Denver Broncos, Baltimore Ravens",
      4: "New Orleans Saints, Chicago Bears, Las Vegas Raiders, Miami Dolphins, Washington Commanders, New York Jets",
      5: "Indianapolis Colts",
    },
  },
  {
    id: "mvp-sb-era", category: AW, answerKind: "player",
    text: "NFL MVP winners (AP, 1966–2025 seasons)",
    tiers: {
      1: "Patrick Mahomes, Tom Brady, Aaron Rodgers, Lamar Jackson, Peyton Manning, Josh Allen, Matthew Stafford",
      2: "Cam Newton, Matt Ryan, Adrian Peterson, Brett Favre, Joe Montana, Barry Sanders, Dan Marino, Emmitt Smith, Walter Payton",
      3: "LaDainian Tomlinson, Kurt Warner, Lawrence Taylor, John Elway, Steve Young, O.J. Simpson, Terrell Davis, Steve McNair, Marshall Faulk, Johnny Unitas",
      4: "Shaun Alexander, Boomer Esiason, Terry Bradshaw, Marcus Allen, Earl Campbell, Thurman Thomas, Joe Theismann, Fran Tarkenton, Bart Starr, Rich Gannon, Alan Page, Ken Stabler, Ken Anderson, John Brodie, Roman Gabriel, Mark Moseley, Larry Brown, Brian Sipe, Earl Morrall",
      5: "Bert Jones",
    },
  },
  {
    id: "dpoy", category: AW, answerKind: "player",
    text: "Defensive Player of the Year winners (AP, 1971–2025 seasons)",
    tiers: {
      1: "Aaron Donald, J.J. Watt, T.J. Watt, Myles Garrett, Lawrence Taylor, Ray Lewis, Nick Bosa",
      2: "Patrick Surtain II, Luke Kuechly, Khalil Mack, Troy Polamalu, Ed Reed, Charles Woodson, Deion Sanders, Reggie White, Stephon Gilmore, Michael Strahan",
      3: "Terrell Suggs, James Harrison, Brian Urlacher, Warren Sapp, Bruce Smith, Mike Singletary, Joe Greene|Mean Joe Greene, Derrick Brooks, Jason Taylor, Rod Woodson",
      4: "Bob Sanders, Dana Stubblefield, Cortez Kennedy, Mel Blount, Jack Lambert, Alan Page, Lee Roy Selmon, Lester Hayes, Kenny Easley, Harvey Martin, Randy Gradishar, Pat Swilling, Bryce Paup, Keith Millard, Dick Anderson",
      5: "Doug Betters",
    },
  },
  {
    id: "heisman", category: AW, answerKind: "player",
    text: "Heisman Trophy winners (1980–2026)",
    tiers: {
      1: "Joe Burrow, Lamar Jackson, Cam Newton, Tim Tebow, Caleb Williams, Travis Hunter, Fernando Mendoza, Johnny Manziel",
      2: "Baker Mayfield, Kyler Murray, Jayden Daniels, Derrick Henry, Reggie Bush, Barry Sanders, Bo Jackson, Jeremiah Smith, Bryce Young, DeVonta Smith, Jameis Winston",
      3: "Robert Griffin III|RG3|RGIII, Marcus Mariota, Mark Ingram, Sam Bradford, Matt Leinart, Carson Palmer, Charles Woodson, Herschel Walker, Doug Flutie, Tim Brown, Marcus Allen, Ricky Williams",
      4: "Eddie George, Desmond Howard, Vinny Testaverde, Troy Smith, Ron Dayne, Danny Wuerffel, Charlie Ward, George Rogers, Andre Ware, Ty Detmer, Eric Crouch, Chris Weinke, Jason White, Mike Rozier, Rashaan Salaam",
      5: "Gino Torretta",
    },
  },
  {
    id: "rush-10k", category: "Career milestones", answerKind: "player",
    text: "Players with 10,000+ career rushing yards (through 2025)",
    hint: "NFL regular season.",
    tiers: {
      1: "Emmitt Smith, Barry Sanders, Walter Payton, Adrian Peterson, Derrick Henry",
      2: "Frank Gore, LaDainian Tomlinson, Jim Brown, Marshawn Lynch, Eric Dickerson, O.J. Simpson",
      3: "Curtis Martin, Jerome Bettis, Marshall Faulk, Edgerrin James, LeSean McCoy, Steven Jackson, Tony Dorsett, Franco Harris",
      4: "Thurman Thomas, Marcus Allen, Ricky Williams, Tiki Barber, Eddie George, John Riggins, Fred Taylor, Jamal Lewis, Corey Dillon, Warrick Dunn, Thomas Jones, Ricky Watters",
      5: "Ottis Anderson",
    },
  },
  {
    id: "rush-2k", category: "Career milestones", answerKind: "player",
    text: "Players who rushed for 2,000+ yards in a season (all-time, through 2025)",
    hint: "NFL regular season. It's an exclusive club.",
    tiers: {
      1: "Saquon Barkley, Derrick Henry, Adrian Peterson",
      2: "Barry Sanders",
      3: "Eric Dickerson, O.J. Simpson",
      4: "Chris Johnson|CJ2K, Terrell Davis",
      5: "Jamal Lewis",
    },
  },
  {
    id: "oroy", category: AW, answerKind: "player",
    text: "Offensive Rookies of the Year (AP, 2000–2025 seasons)",
    tiers: {
      1: "C.J. Stroud, Jayden Daniels, Ja'Marr Chase, Justin Herbert",
      2: "Saquon Barkley, Dak Prescott, Kyler Murray, Cam Newton, Odell Beckham Jr., Adrian Peterson",
      3: "Ben Roethlisberger, Matt Ryan, Robert Griffin III, Alvin Kamara, Garrett Wilson, Todd Gurley, Tetairoa McMillan",
      4: "Vince Young, Sam Bradford, Eddie Lacy, Percy Harvin, Clinton Portis, Anquan Boldin, Cadillac Williams|Carnell Williams, Mike Anderson",
      5: "Anthony Thomas",
    },
  },
  {
    id: "droy", category: AW, answerKind: "player",
    text: "Defensive Rookies of the Year (AP, 2000–2025 seasons)",
    tiers: {
      1: "Micah Parsons, Nick Bosa, Aaron Donald, Von Miller",
      2: "Sauce Gardner|Ahmad Gardner, Will Anderson Jr., Joey Bosa, Luke Kuechly, Ndamukong Suh, Chase Young",
      3: "Jared Verse, Marshon Lattimore, Julius Peppers, Terrell Suggs, Brian Urlacher, Patrick Willis, Shaquille Leonard|Darius Leonard",
      4: "Marcus Peters, Sheldon Richardson, Shawne Merriman, DeMeco Ryans, Carson Schwesinger, Jonathan Vilma, Brian Cushing, Jerod Mayo",
      5: "Kendrell Bell",
    },
  },
  {
    id: "coty", category: "Coaches", answerKind: "coach",
    text: "AP Coach of the Year winners (2000–2025 seasons)",
    tiers: {
      1: "Bill Belichick, Sean McVay, Andy Reid",
      2: "Mike Vrabel, Sean Payton, John Harbaugh, Kevin Stefanski, Jim Harbaugh",
      3: "Kevin O'Connell, Brian Daboll, Bruce Arians, Ron Rivera",
      4: "Matt Nagy, Jason Garrett, Marvin Lewis, Lovie Smith, Marty Schottenheimer, Mike Smith, Jim Haslett",
      5: "Dick Jauron",
    },
  },
  {
    id: "host-countries", category: "Around the world", answerKind: "country",
    text: "Countries outside the U.S. that have hosted an NFL regular-season game (through 2026)",
    tiers: {
      1: "United Kingdom|England|UK|Great Britain|Britain|London, Mexico|Mexico City",
      2: "Germany|Munich|Frankfurt|Berlin, Brazil|Sao Paulo|Rio de Janeiro|Rio",
      3: "Spain|Madrid, Canada|Toronto",
      4: "Ireland|Republic of Ireland|Dublin, Australia|Melbourne",
      5: "France|Paris",
    },
  },
  {
    id: "halftime", category: "Halftime", answerKind: "performer",
    text: "Acts who headlined or guested at a Super Bowl halftime show (2005–2026)",
    hint: "Singers, rappers and bands.",
    tiers: {
      1: "Bad Bunny, Kendrick Lamar, Rihanna, Usher, Beyoncé|Beyonce Knowles, Shakira, Eminem",
      2: "The Weeknd|Weeknd, Lady Gaga|Gaga, Prince, Katy Perry, Bruno Mars, Jennifer Lopez|J Lo|JLo, Justin Timberlake, Dr. Dre|Dre, Snoop Dogg|Snoop, Coldplay|Chris Martin, Madonna, SZA",
      3: "Maroon 5|Adam Levine, Mary J. Blige, 50 Cent, Travis Scott, Paul McCartney, The Rolling Stones|Rolling Stones|Mick Jagger, Bruce Springsteen|E Street Band, The Black Eyed Peas|Black Eyed Peas|Fergie|Will.i.am, Alicia Keys",
      4: "Tom Petty|Tom Petty and the Heartbreakers, The Who, Missy Elliott, Red Hot Chili Peppers|RHCP|Chili Peppers, Lil Jon, Ludacris, Nicki Minaj, Big Boi, Ricky Martin, Kelly Rowland|Destiny's Child, Michelle Williams, Slash, Lenny Kravitz, LMFAO, CeeLo Green|Cee Lo Green|Cee Lo, M.I.A., J Balvin, H.E.R., Anderson .Paak, Mustard|DJ Mustard, Mark Ronson, Jermaine Dupri",
      5: "Emme Muñiz|Emme",
    },
  },
  {
    id: "fitzpatrick-teams", category: "Trades & moves", answerKind: "team",
    text: "Teams Ryan Fitzpatrick started a game for",
    hint: "Nine franchises. Seventeen seasons. One beard.",
    tiers: {
      1: "Miami Dolphins, New York Jets",
      2: "Buffalo Bills, Tampa Bay Buccaneers",
      3: "Houston Texans, Washington Commanders",
      4: "Cincinnati Bengals, Los Angeles Rams",
      5: "Tennessee Titans",
    },
  },
  {
    id: "peterson-teams", category: "Trades & moves", answerKind: "team",
    text: "Teams Adrian Peterson played for",
    hint: "The former MVP running back.",
    tiers: {
      1: "Minnesota Vikings",
      2: "Washington Commanders",
      3: "New Orleans Saints, Arizona Cardinals",
      4: "Detroit Lions, Tennessee Titans",
      5: "Seattle Seahawks",
    },
  },
  {
    id: "stadiums-current", category: "Stadiums", answerKind: "stadium",
    text: "Home stadiums of NFL teams (2025 season)",
    tiers: {
      1: "Lambeau Field|Lambeau, AT&T Stadium|AT and T Stadium|ATT Stadium|AT&T|Cowboys Stadium|Jerry World, Arrowhead Stadium|Arrowhead|GEHA Field at Arrowhead Stadium|GEHA Field, SoFi Stadium|SoFi, MetLife Stadium|MetLife",
      2: "Soldier Field, Gillette Stadium|Gillette, Lincoln Financial Field|The Linc|Linc|Lincoln Financial, Levi's Stadium|Levis, Allegiant Stadium|Allegiant, Caesars Superdome|Superdome|Mercedes-Benz Superdome|Louisiana Superdome, Hard Rock Stadium|Hard Rock",
      3: "Lumen Field|Lumen|CenturyLink Field, Mercedes-Benz Stadium|Mercedes Benz, Ford Field, Empower Field at Mile High|Mile High|Empower Field|Mile High Stadium, U.S. Bank Stadium|US Bank, State Farm Stadium|State Farm, Highmark Stadium|Highmark|Ralph Wilson Stadium",
      4: "Lucas Oil Stadium|Lucas Oil, Raymond James Stadium|Raymond James|Ray Jay, M&T Bank Stadium|M and T Bank Stadium|MT Bank Stadium|M&T Bank, NRG Stadium|NRG|Reliant Stadium, Acrisure Stadium|Acrisure|Heinz Field, Bank of America Stadium|Bank of America, Nissan Stadium|Nissan, EverBank Stadium|EverBank|EverBank Field|TIAA Bank Field, Huntington Bank Field|Huntington Bank|FirstEnergy Stadium|Cleveland Browns Stadium|First Energy Stadium|Browns Stadium, Paycor Stadium|Paycor|Paul Brown Stadium",
      5: "Northwest Stadium|Northwest|FedEx Field|FedExField|Commanders Field",
    },
  },
];
