// YOU DON'T KNOW SQUAT — Expanded Irreverent Comedy Trivia Bank & 3-Feed Live API Snark Engine
// 100% original handcrafted parody questions (108), 16 Dis or Dat sets, 22 Gibberish teasers,
// 12 Squat Attack finales, and 16 Fake Sponsors — PLUS keyless Live Trivia API v2, OpenTDB,
// and Wikipedia "On This Day" weird-history remixing with topic- & sponsor-aware host comedy.

window.SquatBank = (() => {
    const FAKE_SPONSORS = [
        {
            id: 'soggy_toast',
            name: 'SOGGY TOAST™',
            icon: '🍞',
            tagline: 'Now 40% wetter than regular disappointment!',
            bait: 'A freshly microwaved slice of Soggy Toast™',
            tieIn: 'Soggy Toast™ wants to know if your brain is crispier than their breakfast!',
            jackpotLine: 'WAIT A SECOND! YOU FOUND THE WRONG ANSWER OF THE GAME! Soggy Toast™ salutes your bold commitment to damp carbohydrates!'
        },
        {
            id: 'oops_wasabi',
            name: 'OOPS! ALL WASABI™',
            icon: '🟢',
            tagline: 'Because your sinuses had it way too easy today.',
            bait: 'Two giant scoops of Oops! All Wasabi™',
            tieIn: 'Powered by Oops! All Wasabi™ — may your buzzer reflexes sting less than your nose!',
            jackpotLine: 'SIRENS BLARING! WRONG ANSWER OF THE GAME! Oops! All Wasabi™ just cleared your nostrils AND padded your bank account!'
        },
        {
            id: 'left_sock',
            name: 'JUST ONE LEFT SOCK CO.',
            icon: '🧦',
            tagline: 'Where did the right one go? Stop asking questions.',
            bait: 'A slightly damp lone left sock from the dryer',
            tieIn: 'Just One Left Sock Co. reminds you: half the answer is better than none... actually no it isn’t.',
            jackpotLine: 'JACKPOT! WRONG ANSWER OF THE GAME! Just One Left Sock Co. rewards your glorious laundry confusion!'
        },
        {
            id: 'mild_alarm',
            name: 'POLITE SMOKE ALARM™',
            icon: '🔔',
            tagline: '"Excuse me, terrible bother, the kitchen is fully ablaze."',
            bait: 'A whisper from Polite Smoke Alarm™',
            tieIn: 'Polite Smoke Alarm™ would hate to interrupt, so please answer quickly before the studio melts.',
            jackpotLine: 'WHOA! WRONG ANSWER OF THE GAME! Polite Smoke Alarm™ gently clears its throat and hands you four grand!'
        },
        {
            id: 'decaf_energy',
            name: 'NAP-STER ENERGY DRINK',
            icon: '😴',
            tagline: 'Zero caffeine. Zero taurine. Pure lukewarm chamomile.',
            bait: 'Cracking open a cold can of Nap-Ster Energy Drink',
            tieIn: 'Crack open a Nap-Ster Energy Drink and try not to fall asleep before the timer runs out!',
            jackpotLine: 'WAKE UP! WRONG ANSWER OF THE GAME! Nap-Ster Energy Drink is too sleepy to argue, so take the cash!'
        },
        {
            id: 'invisible_tape',
            name: 'GENUINELY INVISIBLE TAPE',
            icon: '🧻',
            tagline: 'Good luck finding the end of the roll before 2034.',
            bait: 'Picking for 45 minutes at Genuinely Invisible Tape',
            tieIn: 'Genuinely Invisible Tape bets you can’t find the right answer faster than the edge of the roll.',
            jackpotLine: 'YOU ACTUALLY FOUND IT! WRONG ANSWER OF THE GAME! Unlike the end of the tape roll, this bonus cash is 100% real!'
        },
        {
            id: 'angry_roomba',
            name: 'VENGEFUL VACUUM-BOT',
            icon: '🤖',
            tagline: 'It bumps your ankles on purpose, and you know it.',
            bait: 'Getting ankle-rammed by Vengeful Vacuum-Bot',
            tieIn: 'Vengeful Vacuum-Bot is circling your shins waiting for a wrong guess!',
            jackpotLine: 'BEEP BOOP JACKPOT! WRONG ANSWER OF THE GAME! Vengeful Vacuum-Bot respects your chaos and wires you $4,000!'
        },
        {
            id: 'lukewarm_soup',
            name: 'ROOM-TEMP CHOWDER EXPRESS',
            icon: '🥣',
            tagline: 'Not hot enough to comfort, not cold enough to be gazpacho.',
            bait: 'A thermos of Room-Temp Chowder Express',
            tieIn: 'Brought to you by Room-Temp Chowder Express — aggressively mediocre since 1998!',
            jackpotLine: 'BOOM! WRONG ANSWER OF THE GAME! Room-Temp Chowder Express celebrates mediocrity with a massive cash payout!'
        },
        {
            id: 'cactus_plush',
            name: 'CACTUS HUGGER PLUSHIES™',
            icon: '🌵',
            tagline: 'Soft emotional support with 100% genuine desert needles.',
            bait: 'Squeezing a deluxe Cactus Hugger Plushie™',
            tieIn: 'Cactus Hugger Plushies™ says this question is going to hurt a little.',
            jackpotLine: 'OUCH-TASTIC! WRONG ANSWER OF THE GAME! Cactus Hugger Plushies™ applauds your fearless disregard for basic safety!'
        },
        {
            id: 'warm_mayo',
            name: 'CAR-DASHBOARD MAYO™',
            icon: '🥪',
            tagline: 'Slow-aged in a parked sedan since July.',
            bait: 'A sunlit jar of Car-Dashboard Mayo™',
            tieIn: 'Car-Dashboard Mayo™ dares you to make an even worse decision than lunch in August!',
            jackpotLine: 'HAZMAT JACKPOT! WRONG ANSWER OF THE GAME! Car-Dashboard Mayo™ hands you $4,000 and an apologetic ginger ale!'
        },
        {
            id: 'sassy_gps',
            name: 'PASSIVE-AGGRESSIVE GPS™',
            icon: '🧭',
            tagline: '"Recalculating... sure, take THAT turn. You always know best."',
            bait: 'Ignoring Passive-Aggressive GPS™ for the fourth time',
            tieIn: 'Passive-Aggressive GPS™ sighs audibly and asks if you’re SURE about this one.',
            jackpotLine: 'U-TURN INTO RICHES! WRONG ANSWER OF THE GAME! Passive-Aggressive GPS™ says "Fine, take the $4,000, see if I care!"'
        },
        {
            id: 'loud_chips',
            name: 'THUNDER-CRUNCH CHIP BAGS™',
            icon: '🍿',
            tagline: 'Engineered at 118 decibels exclusively for quiet movie theaters.',
            bait: 'Opening a bag of Thunder-Crunch Chips™ during a funeral',
            tieIn: 'Thunder-Crunch Chip Bags™ is crinkling loudly right in your ear while you think!',
            jackpotLine: 'DEAFENING JACKPOT! WRONG ANSWER OF THE GAME! Thunder-Crunch Chip Bags™ blasts $4,000 straight into your eardrums!'
        },
        {
            id: 'heavy_balloons',
            name: 'CONCRETE PARTY BALLOONS™',
            icon: '🎈',
            tagline: 'They never float away—mostly because they weigh 19 pounds.',
            bait: 'A celebratory bouquet of Concrete Party Balloons™',
            tieIn: 'Concrete Party Balloons™ hopes your score doesn’t sink as fast as their birthday decor!',
            jackpotLine: 'THUD! WRONG ANSWER OF THE GAME! Concrete Party Balloons™ just dropped four grand straight through the floor!'
        },
        {
            id: 'unerasable_pencil',
            name: 'PERMANENT PENCIL CO.',
            icon: '✏️',
            tagline: 'The rubber tip just smudges your regrets across the whole page.',
            bait: 'Fixing a typo with a Permanent Pencil Co. smudge-brick',
            tieIn: 'Permanent Pencil Co. reminds you: no take-backs once you smash that button!',
            jackpotLine: 'SMUDGED TO PERFECTION! WRONG ANSWER OF THE GAME! Permanent Pencil Co. writes you a totally indelible $4,000 check!'
        },
        {
            id: 'static_vinyl',
            name: 'ALL-STATIC VINYL RECORDS',
            icon: '💿',
            tagline: 'Warm analog crackle without any of those distracting melodies.',
            bait: 'Spinning the 180-gram pressing of All-Static Vinyl',
            tieIn: 'All-Static Vinyl says real audiophiles only hear the buzzing inside your head right now.',
            jackpotLine: 'PURE ANALOG CASH! WRONG ANSWER OF THE GAME! All-Static Vinyl drops the needle right onto $4,000!'
        },
        {
            id: 'tiny_umbrella',
            name: 'TWO-INCH UMBRELLA CORP.',
            icon: '☂️',
            tagline: 'Keeping one single nostril bone-dry in every hurricane.',
            bait: 'Braving a monsoon under a Two-Inch Umbrella™',
            tieIn: 'Two-Inch Umbrella Corp. offers tiny protection against a massive trivia storm!',
            jackpotLine: 'SOAKING-WET JACKPOT! WRONG ANSWER OF THE GAME! Two-Inch Umbrella Corp. rains $4,000 directly onto your head!'
        }
    ];

    const STANDARD_QUESTIONS = [
        {
            id: 'q01',
            category: 'High Culture Meets Low Decisions',
            setup: 'Imagine Beethoven trying to drop a TikTok today.',
            prompt: 'Which famous composer actually kept writing symphonies AFTER going completely deaf—and had to be turned around so he could see the audience applauding?',
            choices: ['Ludwig van Beethoven', 'Wolfgang Amadeus Mozart', 'Johann Sebastian Bach', 'DJ Roomba'],
            answer: 0,
            rightQuip: 'Nailed it! Beethoven literally felt the floor vibrate. Meanwhile I lose focus if someone chews chips nearby.',
            wrongQuip: 'Nope! It was Beethoven. He wrote the Ninth Symphony totally deaf, which is way more impressive than that guess.'
        },
        {
            id: 'q02',
            category: 'Things Older Than Sliced Bread',
            setup: 'Pre-sliced bread hit store shelves in 1928. Brace yourself.',
            prompt: 'Which of these legendary institutions is ACTUALLY OLDER than Oxford University (founded ~1096)?',
            choices: ['Machu Picchu', 'The Aztec Empire', 'The University of Al-Qarawiyyin', 'Nintendo'],
            answer: 2,
            rightQuip: 'Big-brain alert! Al-Qarawiyyin in Morocco was founded in 859 AD—over two centuries before Oxford even ordered chalk.',
            wrongQuip: 'Swing and a miss! Al-Qarawiyyin started in 859 AD. (Fun fact: Nintendo WAS founded in 1889, still older than sliced bread!)'
        },
        {
            id: 'q03',
            category: 'Wait, WHO Named This?!',
            setup: 'Scientists have PhDs and still name things like sleep-deprived undergrads.',
            prompt: 'What is the REAL official name for a group of flamingos?',
            choices: ['A flamboyance', 'A pinkening', 'A lawn ornament', 'A shrimp cartel'],
            answer: 0,
            rightQuip: 'A FLAMBOYANCE! Whoever named collective nouns peaked right there and retired immediately.',
            wrongQuip: 'Wrong! It is officially a FLAMBOYANCE. Though "shrimp cartel" honestly deserves a peer-reviewed paper.'
        },
        {
            id: 'q04',
            category: 'Shakespeare or 2005 Emo Lyric?',
            setup: 'Eyeliner and ruffled collars have a shockingly high overlap.',
            prompt: 'Who actually wrote the ultra-dramatic line: "Hell is empty and all the devils are here"?',
            choices: ['William Shakespeare', 'My Chemical Romance', 'Fall Out Boy', 'Panic! at the Disco'],
            answer: 0,
            rightQuip: 'Correct! That is Ariel in "The Tempest." Billy Shakes basically invented Hot Topic four centuries early.',
            wrongQuip: 'Fooled ya! That is 100% Shakespeare ("The Tempest"), though Pete Wentz definitely wishes he wrote it first.'
        },
        {
            id: 'q05',
            category: 'Nature Is Unhinged',
            setup: 'Evolution occasionally clicks "Randomize All" and walks away.',
            prompt: 'Which adorable Australian marsupial poops literal CUBES so they do not roll away?',
            choices: ['Wombat', 'Koala', 'Quokka', 'Platypus'],
            answer: 0,
            rightQuip: 'BOOM! Wombats make 80 to 100 little dice-shaped cubes a night. Nature’s very own Tetris champions.',
            wrongQuip: 'Nope! It is the WOMBAT. Scientists even won an Ig Nobel Prize figuring out how their intestines do geometry.'
        },
        {
            id: 'q06',
            category: 'Space Stuff That Will Ruin Your Sleep',
            setup: 'Quick planetary calendar check before you book an Airbnb off-world.',
            prompt: 'On which planet is a single DAY (one full spin) actually LONGER than its entire YEAR?',
            choices: ['Venus', 'Mercury', 'Mars', 'Pluto (still mad about the demotion)'],
            answer: 0,
            rightQuip: 'Spot on! Venus spins backwards AND takes 243 Earth days to rotate once, versus 225 days to orbit the Sun. Pure chaos.',
            wrongQuip: 'Crash landing! It is VENUS—spinning backwards in slow-motion like it forgot why it walked into the room.'
        },
        {
            id: 'q07',
            category: 'History’s Dumbest Military Campaigns',
            setup: 'In 1932, Australia sent soldiers with actual machine guns into the Outback.',
            prompt: 'Who decisively WON the Great War of 1932 in Western Australia?',
            choices: ['Emus', 'Kangaroos', 'Drop Bears', 'Giant Cane Toads'],
            answer: 0,
            rightQuip: 'THE EMUS! Flightless birds dodged artillery via sheer chaotic zig-zagging. Undefeated heavyweight champs.',
            wrongQuip: 'Wrong! The EMUS won! The military literally retreated after realizing giant birds have way better cardio.'
        },
        {
            id: 'q08',
            category: 'Foods Lying Right to Your Face',
            setup: 'Botanists love ruining fruit salads with technicalities.',
            prompt: 'According to strict botany, which of these is ACTUALLY classified as a berry?',
            choices: ['Banana', 'Strawberry', 'Raspberry', 'Blackberry'],
            answer: 0,
            rightQuip: 'YES! Bananas, kiwis, and watermelons are berries, while strawberries are complete frauds. Trust nobody.',
            wrongQuip: 'Betrayed by grocery store propaganda! BANANAS are true berries; strawberries are just impostors wearing seeds outside.'
        },
        {
            id: 'q09',
            category: '90s Tech Archaeology',
            setup: 'Kids today will never know the fear of someone picking up the landline.',
            prompt: 'What was the very first video ever uploaded to YouTube in April 2005?',
            choices: ['Co-founder Jawed at the zoo talking about elephants', 'A cat falling off a microwave', 'Charlie biting his brother’s finger', 'A grainy Rickroll'],
            answer: 0,
            rightQuip: '"Me at the zoo" — 19 seconds of "cool thing about these guys is they have really, really long trunks." Cinema.',
            wrongQuip: 'Nope! It was 19 seconds of co-founder Jawed Karim standing in front of elephants at the San Diego Zoo.'
        },
        {
            id: 'q10',
            category: 'Dead Presidents Doing Weird Stuff',
            setup: 'Forget Mount Rushmore—let’s talk about the weird White House pets.',
            prompt: 'Which U.S. President kept a pet raccoon named Rebecca who roamed the White House on a leash?',
            choices: ['Calvin Coolidge', 'Abraham Lincoln', 'Theodore Roosevelt', 'Andrew Jackson'],
            answer: 0,
            rightQuip: 'Silent Cal! Someone sent Rebecca to be Thanksgiving dinner and Coolidge basically said "absolutely not, she lives here now."',
            wrongQuip: 'Wrong! It was CALVIN COOLIDGE! He pardoned a raccoon sent for dinner and made her First Trash Panda.'
        },
        {
            id: 'q11',
            category: 'Cinema Plot Holes & Trivia',
            setup: 'Time to test whether your movie brain is still functioning.',
            prompt: 'In the original "Toy Story" (1995), what company made the giant arcade claw machine full of squeaky green aliens?',
            choices: ['Pizza Planet', 'Buy n Large', 'Dinoco', 'Al’s Toy Barn'],
            answer: 0,
            rightQuip: 'THE CLAWWW! Pizza Planet — whose yellow pickup truck has somehow snuck into almost every Pixar movie since.',
            wrongQuip: 'Ooooh, the Claw has rejected you! That legendary shrine of squeaky green aliens lived at PIZZA PLANET.'
        },
        {
            id: 'q12',
            category: 'Geography Traps for Confident People',
            setup: 'Pull up a mental globe and prepare to feel slightly betrayed.',
            prompt: 'Which U.S. state is simultaneously the furthest NORTH, furthest WEST, and—technically—furthest EAST?',
            choices: ['Alaska', 'Maine', 'Hawaii', 'Florida (emotionally)'],
            answer: 0,
            rightQuip: 'BOOM! Alaska’s Aleutian Islands cross the 180° meridian into the Eastern Hemisphere. Geography technicality unlocked!',
            wrongQuip: 'Gotcha! It is ALASKA—the Aleutian Islands poke across the 180th meridian, stealing East right out from under Maine.'
        },
        {
            id: 'q13',
            category: 'Medieval Vibes Only',
            setup: 'Before Netflix, people entertained themselves in deeply questionable ways.',
            prompt: 'What was an actual job title in Tudor royal courts called the "Groom of the Stool"?',
            choices: ['Attendant who assisted the king in the bathroom', 'Royal chair carpenter', 'Keeper of the palace tavern', 'Official castle shoe-polisher'],
            answer: 0,
            rightQuip: 'YEP! And somehow it was one of the highest-status, wealthiest jobs in England because you got private face-time with the king.',
            wrongQuip: 'Oh sweet innocent soul—he literally managed the king’s portable toilet. And nobles FOUGHT over that job!'
        },
        {
            id: 'q14',
            category: 'Video Game Lore Check',
            setup: 'Before he was saving princesses, our favorite plumber had a totally different vibe.',
            prompt: 'What was Mario’s original name when he first jumped over barrels in 1981’s "Donkey Kong"?',
            choices: ['Jumpman', 'Giuseppe', 'Red Hat Guy', 'Plumber Pete'],
            answer: 0,
            rightQuip: 'JUMPMAN! Later renamed Mario after Nintendo of America’s landlord Mario Segale showed up asking for rent. True story!',
            wrongQuip: 'Game over! He started out as JUMPMAN—a carpenter, not even a plumber yet!'
        },
        {
            id: 'q15',
            category: 'Weird Science You Can Brag About',
            setup: 'Do not try this in your kitchen unless you really hate your lease deposit.',
            prompt: 'Which metal is solid at cool room temperature, yet melts right into a puddle in the palm of your hand?',
            choices: ['Gallium', 'Titanium', 'Tungsten', 'Aluminum'],
            answer: 0,
            rightQuip: 'GALLIUM! Melts at 85.6°F (29.8°C), which is why chemistry pranksters make spoons out of it and watch them vanish in hot tea.',
            wrongQuip: 'Nope! It is GALLIUM! Tungsten doesn’t melt until over 6,000°F—if that melts in your hand, see a doctor.'
        },
        {
            id: 'q16',
            category: 'Pop Music Fever Dreams',
            setup: 'That song you swore came out "like five years ago" is now eligible to vote.',
            prompt: 'Which iconic 1980s music video was famously directed by horror legend John Landis and ran a wild 14 minutes long?',
            choices: ['Michael Jackson’s "Thriller"', 'a-ha’s "Take On Me"', 'Queen’s "Bohemian Rhapsody"', 'Rick Astley’s "Never Gonna Give You Up"'],
            answer: 0,
            rightQuip: 'THRILLER! Complete with Vincent Price’s cackle and zombie choreography that still shows up at every wedding reception.',
            wrongQuip: 'Wrong! It was "Thriller" — 14 glorious minutes of zombies, popcorn, and leather jackets.'
        },
        {
            id: 'q17',
            category: 'Animal Kingdom Flexes',
            setup: 'Humans think we are fancy with our opposable thumbs. Cute.',
            prompt: 'How many hearts does an octopus casually walk (well, jet-propel) around with?',
            choices: ['Three', 'One', 'Two', 'Eight, one per arm'],
            answer: 0,
            rightQuip: 'THREE HEARTS! Two pump blood to the gills, one to the body—and they have blue copper-based blood. Straight-up aliens.',
            wrongQuip: 'Nope! Octopuses pack THREE hearts (plus nine brains—one central, one in each arm). Basically smarter than my router.'
        },
        {
            id: 'q18',
            category: 'Board Game Betrayals',
            setup: 'Nothing destroys family holiday peace quite like cardboard capitalism.',
            prompt: 'The game "Monopoly" was originally based on "The Landlord’s Game" (1903), created by Elizabeth Magie to warn players ABOUT what?',
            choices: ['The evils of concentrated land monopolies', 'The dangers of tiny metallic top hats', 'How to cheat at dice', 'Why railroads are overpriced'],
            answer: 0,
            rightQuip: 'IRONIC, RIGHT?! It was designed to show how monopolies ruin everyone’s evening—and it succeeded so well people flip tables over it.',
            wrongQuip: 'Missed it! Elizabeth Magie literally designed it as an anti-monopoly warning. Then Parker Brothers turned it into family warfare.'
        },
        {
            id: 'q19',
            category: 'Wait, That’s What It Stands For?!',
            setup: 'Acronyms we say every day while having zero idea what the letters mean.',
            prompt: 'What does the "S" in "LASER" officially stand for?',
            choices: ['Stimulated', 'Super', 'Solar', 'Sizzling'],
            answer: 0,
            rightQuip: 'Light Amplification by STIMULATED Emission of Radiation! Say that five times fast without sounding like a Bond villain.',
            wrongQuip: 'BZZT! It’s STIMULATED—Light Amplification by Stimulated Emission of Radiation. Still sounds cooler than "flashy beam."'
        },
        {
            id: 'q20',
            category: 'Culinary Plot Twists',
            setup: 'Prepare to question everything you ever ordered at a restaurant.',
            prompt: 'Where was the classic Caesar salad ACTUALLY invented in 1924?',
            choices: ['Tijuana, Mexico', 'Rome, Italy', 'New York City', 'Athens, Greece'],
            answer: 0,
            rightQuip: 'TIJUANA! Italian immigrant chef Caesar Cardini whipped it up tableside during a 4th of July rush when supplies ran low.',
            wrongQuip: 'Et tu, trivia player? It was invented in TIJUANA, MEXICO by chef Caesar Cardini—zero Roman emperors involved!'
        },
        {
            id: 'q21',
            category: 'Mythology Was Basically Soap Opera',
            setup: 'Greek gods solved 99% of their problems by turning someone into a tree or a spider.',
            prompt: 'According to Greek myth, which goddess sprang fully grown and wearing full armor straight out of Zeus’s splitting headache?',
            choices: ['Athena', 'Artemis', 'Aphrodite', 'Hera'],
            answer: 0,
            rightQuip: 'ATHENA! Hephaestus literally whacked Zeus’s forehead with an axe and out popped the goddess of wisdom. Worst migraine ever.',
            wrongQuip: 'Wrong! It was ATHENA—born straight out of Zeus’s skull in full battle gear. Advil hadn’t been invented yet.'
        },
        {
            id: 'q22',
            category: 'Internet Hall of Shame',
            setup: 'Let’s test your deep digital lore.',
            prompt: 'What does HTTP status code 418 famously mean—baked into an official 1998 internet spec as an April Fools’ joke?',
            choices: ['I’m a teapot', 'Server went out for coffee', 'Too many cat videos', 'Your Wi-Fi is judging you'],
            answer: 0,
            rightQuip: '418: I’M A TEAPOT! Part of the Hyper Text Coffee Pot Control Protocol, and developers fought to keep it in the spec forever.',
            wrongQuip: '404 Correct Answer Not Found! Code 418 is literally "I’m a teapot"—the greatest nerdy inside joke on the web.'
        },
        {
            id: 'q23',
            category: 'Sports Rules Nobody Reads',
            setup: 'Someone actually had to sit down and measure this.',
            prompt: 'How many dimples does a standard modern golf ball typically have?',
            choices: ['Between 300 and 500', 'Exactly 64', 'About 1,200', 'Around 90'],
            answer: 0,
            rightQuip: 'HOLE IN ONE! Usually 300–500 dimples (most commonly 336). Without them, a drive would barely go half as far!',
            wrongQuip: 'Into the sand trap! Most golf balls rock 300 to 500 dimples—aerodynamic chaos in miniature.'
        },
        {
            id: 'q24',
            category: 'Classic Sci-Fi Fact Check',
            setup: 'Nerds, assemble. No peeking at your shelf of action figures.',
            prompt: 'In Douglas Adams’ "The Hitchhiker’s Guide to the Galaxy," what single household item is declared the most massively useful thing an interstellar hitchhiker can carry?',
            choices: ['A towel', 'Duct tape', 'A spork', 'Spare batteries'],
            answer: 0,
            rightQuip: 'DON’T PANIC! Always know where your towel is—warmth, sail, shield, and instant proof you have your life together.',
            wrongQuip: 'Time to panic! It’s A TOWEL! You clearly haven’t hitched a ride with Ford Prefect lately.'
        },
        {
            id: 'q25',
            category: 'Human Body Glitches',
            setup: 'Your skeleton is doing weird stuff right now while you read this.',
            prompt: 'Approximately how many MORE bones is a newborn baby born with compared to an adult human (206)?',
            choices: ['Roughly 90–100 extra bones', 'Zero—same exact number', 'Only 12 extra', 'Over 400 extra'],
            answer: 0,
            rightQuip: 'NAILED IT! Babies start with ~300 bones, many of which fuse together as you grow into a creaky adult with 206.',
            wrongQuip: 'Nope! Babies are born with ~300 bones (almost 100 extra!), which gradually fuse together like Voltron.'
        },
        {
            id: 'q26',
            category: 'Cartoon Physics Certified',
            setup: 'Saturday morning television taught us everything we know about gravity.',
            prompt: 'What is the full middle-initial-included name of Bugs Bunny’s speech-impediment-having hunting nemesis?',
            choices: ['Elmer J. Fudd', 'Elmer T. Fudd', 'Elmer Q. Fudd', 'Elmer Z. Fudd'],
            answer: 0,
            rightQuip: 'Be vewy, vewy quiet—it’s ELMER J. FUDD! (And according to one cartoon, he’s a millionaire who owns a mansion and a yacht.)',
            wrongQuip: 'What’s up, wrong answer? It’s ELMER J. FUDD. Better luck next wabbit season.'
        },
        {
            id: 'q27',
            category: 'Tiny Countries, Massive Ego',
            setup: 'You can jog across some sovereign nations before your playlist hits track three.',
            prompt: 'Which is the SMALLEST independent country in the entire world by land area?',
            choices: ['Vatican City', 'Monaco', 'San Marino', 'Liechtenstein'],
            answer: 0,
            rightQuip: 'VATICAN CITY! At 0.19 square miles, it’s smaller than New York’s Central Park—and technically has the highest Pope-per-capita rate on Earth.',
            wrongQuip: 'Wrong passport! VATICAN CITY takes the crown at just 0.19 square miles.'
        },
        {
            id: 'q28',
            category: 'Music Nerd Showdown',
            setup: 'Time to see if your Spotify Wrapped actually taught you anything.',
            prompt: 'Which iconic rock band got its name from a 1968 joke that their supergroup would go down like a "lead balloon"?',
            choices: ['Led Zeppelin', 'Black Sabbath', 'Pink Floyd', 'Rolling Stones'],
            answer: 0,
            rightQuip: 'STAIRWAY TO CASH! Keith Moon of The Who joked they’d go down like a "lead zeppelin"—they dropped the "a" so nobody pronounced it "leed."',
            wrongQuip: 'Whole Lotta Wrong! It was LED ZEPPELIN—named after Keith Moon’s savage prediction that they’d crash and burn.'
        },
        {
            id: 'q29',
            category: 'Everyday Objects With Wild Backstories',
            setup: 'Half of modern civilization was invented by total accident.',
            prompt: 'Bubble wrap was originally invented in 1957 by engineers trying to create what trendy household product?',
            choices: ['Textured 3D wallpaper', 'Inflatable winter coats', 'Soundproof ceiling tiles', 'Bouncy hospital mattresses'],
            answer: 0,
            rightQuip: '3D WALLPAPER! Nobody wanted plastic-bubble walls, then IBM needed shipping padding for computers—and stress-relief history was made.',
            wrongQuip: 'Pop goes your bankroll! It was meant to be TEXTURED 3D WALLPAPER. Imagine leaning on your living room wall and setting off 400 pops.'
        },
        {
            id: 'q30',
            category: 'Ancient World Flexes',
            setup: 'Long before smartphones, ancient engineers were already showing off.',
            prompt: 'Cleopatra lived CLOSER in time to the invention of the iPhone than she did to what ancient wonder?',
            choices: ['The building of the Great Pyramid of Giza', 'The fall of Troy', 'The founding of Rome', 'Alexander the Great'],
            answer: 0,
            rightQuip: 'MIND BLOWN! The Great Pyramid was ~2,500 years old when Cleopatra lived; the iPhone came just ~2,037 years after her.',
            wrongQuip: 'Time-travel fail! The Great Pyramid of Giza was ALREADY ancient history by the time Cleopatra walked around.'
        },
        {
            id: 'q31',
            category: 'Movie Lines Everyone Misquotes',
            setup: 'Prepare for a classic Mandela Effect meltdown.',
            prompt: 'In "The Empire Strikes Back," what does Darth Vader ACTUALLY say right before revealing the big family secret?',
            choices: ['"No, I am your father."', '"Luke, I am your father."', '"Search your feelings, Luke..."', '"Surprise, kid!"'],
            answer: 0,
            rightQuip: 'THE FORCE IS STRONG! He says "No, I am your father" in reply to Luke saying Vader killed his father. Zero "Luke" in that line!',
            wrongQuip: 'Disturbance in the trivia Force! He NEVER says "Luke, I am your father"—it is "No, I am your father."'
        },
        {
            id: 'q32',
            category: 'Word Origins That Make Zero Sense',
            setup: 'English is just three languages stacked in a trench coat.',
            prompt: 'The word "avocado" comes from an Aztec Nahuatl word ("āhuacatl") that was ALSO slang for what?',
            choices: ['Testicle', 'Green butter', 'Tree pear', 'Rich person’s toast'],
            answer: 0,
            rightQuip: 'CORRECT! Have fun thinking about that the next time you pay $4 extra for guacamole.',
            wrongQuip: 'Oh, you innocent brunch-lover! "Āhuacatl" also meant TESTICLE, because of how they hang in pairs on the tree.'
        },
        {
            id: 'q33',
            category: 'Chemistry Without the Lab Goggles',
            setup: 'One letter of the alphabet got completely ghosted by every chemist in history.',
            prompt: 'Which of these letters NEVER appears anywhere in any official element name or symbol on the Periodic Table?',
            choices: ['J', 'K', 'X', 'Z'],
            answer: 0,
            rightQuip: 'LETTER J! Potassium has K, Xenon has X, Zinc has Z—meanwhile J wasn’t even invited to the lab party.',
            wrongQuip: 'BZZT! It’s J! K (Potassium), X (Xenon), and Z (Zinc) all showed up for roll call, while J stayed home.'
        },
        {
            id: 'q34',
            category: 'TV History Gold',
            setup: 'Sitcoms have been recycling the same couch for 70 years.',
            prompt: 'Which pioneering 1950s sitcom was the first major TV show to shoot live in front of a studio audience using three cameras on 35mm film—basically inventing reruns?',
            choices: ['I Love Lucy', 'The Honeymooners', 'Leave It to Beaver', 'The Twilight Zone'],
            answer: 0,
            rightQuip: 'LUCY & DESI! Desi Arnaz insisted on 35mm film in Hollywood, which created syndication reruns and made them television royalty.',
            wrongQuip: 'You got some ’splainin’ to do! It was I LOVE LUCY—Desi Arnaz practically invented modern TV production.'
        },
        {
            id: 'q35',
            category: 'Extreme Weather & Planetary Chaos',
            setup: 'Pack a REALLY serious umbrella for this destination.',
            prompt: 'Scientists believe the extreme pressure inside Neptune and Uranus causes it to literally RAIN what?',
            choices: ['Diamonds', 'Liquid gold', 'Boiling espresso', 'Solid iron anvils'],
            answer: 0,
            rightQuip: 'DIAMOND RAIN! Crushing methane molecules split apart and fall as sparkling gems. Good luck affording the shipping fees.',
            wrongQuip: 'Forecast says WRONG! Uranus and Neptune literally rain DIAMONDS deep inside their icy atmospheres.'
        },
        {
            id: 'q36',
            category: 'Art Heist Shenanigans',
            setup: 'Before 1911, the Mona Lisa was honestly kinda mid-tier famous.',
            prompt: 'How did handyman Vincenzo Peruggia steal the Mona Lisa straight out of the Louvre in 1911?',
            choices: ['Hid overnight in a broom closet and walked out with it under his coat', 'Rappelled through a skylight on a wire', 'Swapped it with a fake drawn in crayon', 'Bribed the guards with croissants'],
            answer: 0,
            rightQuip: 'BROOM CLOSET HEIST! He literally unhooked it from the wall, hid it under his smock, and strolled out the door. Security was vibes-only in 1911.',
            wrongQuip: 'No laser grids needed! He just hid in a broom closet, tucked it under his coat, and walked right out!'
        },

        // === NEW WAVE OF 72 ORIGINAL HIGH-CULTURE-MEETS-POP-CULTURE YDKJ QUESTIONS (q37–q108) ===
        {
            id: 'q37',
            category: 'Sigmund Freud’s Worst Side-Quest',
            setup: 'Before analyzing everyone’s dreams, Freud had a VERY weird grad-school summer.',
            prompt: 'In 1876, a 19-year-old Sigmund Freud dissected over 400 eels in Trieste, Italy, desperately hunting for what?',
            choices: ['Eel testicles', 'Electric batteries', 'Tiny pearls', 'The secret of sushi'],
            answer: 0,
            rightQuip: 'EEL TESTICLES! Nobody knew how eels reproduced—and Freud famously came up empty-handed and switched to human brains instead.',
            wrongQuip: 'Freudian slip! Young Freud spent months hunting for EEL TESTICLES. Tell me how that makes you feel.'
        },
        {
            id: 'q38',
            category: 'Fast Food Meets Fine Art',
            setup: 'Imagine Michelangelo yelling about missing dipping sauce at a drive-thru.',
            prompt: 'If you order a McDonald’s Quarter Pounder in Paris (yes, like in "Pulp Fiction"), what do they call it—and WHY?',
            choices: ['"Royal Cheese," because France uses the metric system', '"Le Big Beef," because French law bans fractions', '"Quarter Euro," for tax purposes', '"Le Napoleon," because he loved ketchup'],
            answer: 0,
            rightQuip: 'ROYAL CHEESE! They don’t know what the heck a Quarter Pound is over there. Vincent Vega sends his regards.',
            wrongQuip: 'Zut alors! It’s the ROYAL CHEESE, because France uses grams and kilograms, not imperial pounds.'
        },
        {
            id: 'q39',
            category: 'Classical Music Beefs',
            setup: 'You think modern rap diss tracks are petty? Try 18th-century Vienna.',
            prompt: 'Why did Joseph Haydn write a sudden loud chord right in the middle of his "Surprise Symphony" (No. 94)?',
            choices: ['To jolt awake wealthy aristocrats napping in the audience', 'Because a chandelier fell during rehearsal', 'To drown out Mozart coughing in row three', 'His cat walked onto the timpani'],
            answer: 0,
            rightQuip: 'JUMP-SCARE CLASSICAL! Haydn literally laughed that "it will make the ladies jump!" The 1791 equivalent of an airhorn.',
            wrongQuip: 'Wake up! Haydn dropped that massive fortissimo bang specifically to startle snoozing London aristocrats.'
        },
        {
            id: 'q40',
            category: 'Greek Mythology HR Violations',
            setup: 'If Mount Olympus had an HR department, Zeus would live in mandatory training.',
            prompt: 'Suppose Narcissus downloaded Instagram today. In the original Greek myth, what actually doomed him?',
            choices: ['Staring at his own reflection in a pool until he wasted away', 'Tripping into a volcano while flexing', 'Challenging Apollo to a selfie contest', 'Getting turned into a mirror by Hera'],
            answer: 0,
            rightQuip: 'OG INFLUENCER! Narcissus fell so hard for his own reflection in a pond that he starved—and turned into a daffodil.',
            wrongQuip: 'Look in the mirror and weep! He stared at his own reflection in a pool until he withered away.'
        },
        {
            id: 'q41',
            category: 'Literature’s Shortest Flexes',
            setup: 'Next time someone complains your text message was "too dry," cite Victor Hugo.',
            prompt: 'After publishing "Les Misérables," Victor Hugo allegedly sent his publisher the shortest letter in literary history—just "?" What single character did the publisher wire back?',
            choices: ['!', '$', '✓', '👍'],
            answer: 0,
            rightQuip: 'JUST "!" — which meant the book was selling like French hotcakes! Zero fluff, pure 1862 hype.',
            wrongQuip: 'Missed the punctuation! The publisher simply replied "!" to announce it was a smash hit.'
        },
        {
            id: 'q42',
            category: 'Sharks Are Basically Immortals',
            setup: 'Your favorite celebrity isn’t even close to this old-school.',
            prompt: 'Sharks have been swimming around Earth’s oceans longer than WHICH of these things has even EXISTED?',
            choices: ['Both trees AND Saturn’s rings', 'Only the internet', 'The Pacific Ocean', 'Gravity'],
            answer: 0,
            rightQuip: 'SHARKS > TREES > SATURN’S RINGS! Sharks are ~400+ million years old; trees are ~350 million, and Saturn’s rings may be under 200 million!',
            wrongQuip: 'Chomped! Sharks predate BOTH trees AND Saturn’s icy rings. Respect your cartilaginous elders.'
        },
        {
            id: 'q43',
            category: 'Royal Fashion Disasters',
            setup: 'Turns out medieval kings invented flex-culture before sneakers even existed.',
            prompt: 'King Henry VIII was famous for six wives—and for stuffing what bizarre status symbol into his royal armor and outfits?',
            choices: ['An outrageously padded, oversized codpiece', 'Live songbirds sewn into his sleeves', 'Solid gold kneepads shaped like lions', 'Velvet shoulder pads two feet wide'],
            answer: 0,
            rightQuip: 'THE MEGA-CODPIECE! You can literally still see Henry VIII’s hilariously ambitious steel armor on display at the Tower of London.',
            wrongQuip: 'Wrong royal flex! Henry VIII rocked an absurdly oversized CODPIECE—the original overcompensation.'
        },
        {
            id: 'q44',
            category: 'Science Accidents That Paid Rent',
            setup: 'Sometimes messing up at work doesn’t get you fired—it gets you a patent.',
            prompt: 'Engineer Percy Spencer accidentally invented the microwave oven in 1945 after radar waves melted what snack in his pocket?',
            choices: ['A peanut cluster candy bar', 'A grilled cheese sandwich', 'A stick of butter', 'A gummy bear'],
            answer: 0,
            rightQuip: 'MELTED POCKET CANDY! Then he tested popcorn kernels and an egg—which exploded right in his coworker’s face. Science!',
            wrongQuip: 'Cold in the middle, scalding on the edges! A radar magnetron melted a PEANUT CLUSTER BAR right in Spencer’s pocket.'
        },
        {
            id: 'q45',
            category: 'Bizarre Lawbooks of Planet Earth',
            setup: 'Every weird law exists because ONE guy ruined it for everybody.',
            prompt: 'In Switzerland, it is genuinely illegal to own just ONE of which social household pet?',
            choices: ['Guinea pig', 'Goldfish bowl cactus', 'Tarantula', 'Hermit crab'],
            answer: 0,
            rightQuip: 'GUINEA PIGS! Swiss animal welfare law says keeping one alone causes loneliness—there are even "rent-a-guinea-pig" matchmaking services!',
            wrongQuip: 'Lonely guess! Switzerland legally requires GUINEA PIGS to have a buddy so they don’t get depressed.'
        },
        {
            id: 'q46',
            category: 'Video Game Urban Legends That Were Real',
            setup: 'Sometimes the crazy rumor from the school playground actually happened.',
            prompt: 'In 2014, documentary filmmakers dug up a New Mexico landfill and confirmed Atari really HAD buried thousands of unsold copies of what infamous 1982 game?',
            choices: ['E.T. the Extra-Terrestrial', 'Superman 64', 'Pong: The Sequel', 'Pac-Man’s Tax Audit'],
            answer: 0,
            rightQuip: 'E.T. PHONE EXCAVATOR! Rushed in five weeks for Christmas 1982, it became gaming’s most legendary desert burial.',
            wrongQuip: 'Buried in the sand! It was 1982’s E.T. THE EXTRA-TERRESTRIAL—excavated right out of Alamogordo, New Mexico.'
        },
        {
            id: 'q47',
            category: 'Grammar Police Have Arrived',
            setup: 'If you ever lose an argument online, deploy this deeply nerdy fact.',
            prompt: 'What is the delightfully weird punctuation mark "‽" (a question mark and exclamation point fused together) officially called?',
            choices: ['An interrobang', 'An excla-huh', 'A drama-hook', 'A shriek-mark'],
            answer: 0,
            rightQuip: 'INTERROBANG‽ Invented in 1962 by ad exec Martin Speckter for sentences like "You spent $400 on WHAT‽"',
            wrongQuip: 'What‽ Wrong! It’s an INTERROBANG—easily the coolest word in any typeface manual.'
        },
        {
            id: 'q48',
            category: 'Cinema Stunts Gone Wild',
            setup: 'Before CGI, movie directors just shrugged and hoped nobody got sued.',
            prompt: 'In the 1975 thriller "Jaws," what did the crew sarcastically nickname the constantly malfunctioning mechanical shark?',
            choices: ['Bruce (after Spielberg’s lawyer)', 'Chompy', 'Finley', 'Jawsy McJawsface'],
            answer: 0,
            rightQuip: 'BRUCE! Named after Steven Spielberg’s attorney Bruce Ramer—and later immortalized as the vegetarian shark in "Finding Nemo"!',
            wrongQuip: 'You’re gonna need a bigger trivia brain! They named the mechanical shark BRUCE after Spielberg’s lawyer.'
        },
        {
            id: 'q49',
            category: 'Pop-Tart Meets Philosophy',
            setup: 'René Descartes walks into a diner, orders coffee, and instantly overthinks it.',
            prompt: 'Descartes wrote "Cogito, ergo sum"—"I think, therefore I am." Which branch of mathematics did he ALSO invent while supposedly watching a fly walk across his ceiling?',
            choices: ['Cartesian coordinate geometry (the X-Y graph)', 'Long division', 'Sudoku', 'The tip calculator'],
            answer: 0,
            rightQuip: 'X-Y COORDINATES! Next time you graph a parabola in math class, blame Descartes staring lazily at a bedroom fly.',
            wrongQuip: 'You didn’t think, therefore you missed! Descartes gave us CARTESIAN COORDINATE GEOMETRY (the X-Y plane).'
        },
        {
            id: 'q50',
            category: 'Animal Kingdom Drama',
            setup: 'Forget reality TV—nature documentaries are way messier.',
            prompt: 'Why do sea otters adorably hold hands while floating on their backs to sleep?',
            choices: ['So they don’t drift apart on ocean currents', 'To check each other’s pulse', 'Because they’re playing aquatic thumb war', 'To pass secret clams back and forth'],
            answer: 0,
            rightQuip: 'AFLOAT TOGETHER! They form cozy "rafts" and hold paws (or wrap in kelp) so the tide doesn’t carry their nap buddy away.',
            wrongQuip: 'Drifted right past the right answer! Sea otters hold hands so ocean currents don’t separate them while sleeping.'
        },
        {
            id: 'q51',
            category: 'Music Chart Oddities',
            setup: 'The Billboard charts have witnessed some truly bizarre moments.',
            prompt: 'Which heavy-metal legend infamously bit the head off a real bat onstage in Des Moines, Iowa in 1982—genuinely thinking it was a rubber toy?',
            choices: ['Ozzy Osbourne', 'Alice Cooper', 'Gene Simmons', 'David Bowie'],
            answer: 0,
            rightQuip: 'OZZY! He immediately had to go get rabies shots afterward. Moral of the story: inspect mystery stage snacks first.',
            wrongQuip: 'Crazy Train derailed! It was OZZY OSBOURNE—who genuinely thought a fan had thrown a rubber bat.'
        },
        {
            id: 'q52',
            category: 'Ancient Rome Was Unhinged',
            setup: 'People romanticize the Roman Empire while forgetting their bathroom habits.',
            prompt: 'Why did ancient Roman emperors actually tax public urinals ("pecunia non olet" — money doesn’t stink)?',
            choices: ['Ammonia in urine was valuable for laundering togas and tanning leather', 'To fund marble statues of frogs', 'Because senators kept hogging the stalls', 'To pay for gladiator halftime shows'],
            answer: 0,
            rightQuip: 'YES! Emperor Vespasian taxed urine collected by Roman fullers (dry cleaners) who used its ammonia as bleach. Laundry day was WILD.',
            wrongQuip: 'Flush that guess! Roman laundries bought collected urine for its ammonia to whiten togas—and Vespasian taxed it!'
        },
        {
            id: 'q53',
            category: 'Geography Brain-Melters',
            setup: 'Warning: this map fact makes grown adults grab an atlas in disbelief.',
            prompt: 'Which of these U.S. cities is actually FARTHER WEST than Los Angeles, California?',
            choices: ['Reno, Nevada', 'Phoenix, Arizona', 'Salt Lake City, Utah', 'Denver, Colorado'],
            answer: 0,
            rightQuip: 'RENO, NEVADA! California bends sharply eastward as it goes south, putting Reno (119.8°W) west of L.A. (118.2°W)!',
            wrongQuip: 'Map fail! RENO, NEVADA sits farther west than Los Angeles because of California’s dramatic diagonal coastline.'
        },
        {
            id: 'q54',
            category: 'Space Race Pettiest Moments',
            setup: 'Billions of dollars in rocket science, still tripped up by stationery.',
            prompt: 'Despite the famous myth that NASA spent millions on a space pen while Soviets used pencils, why did BOTH agencies actually stop using wooden graphite pencils in orbit?',
            choices: ['Floating graphite dust and broken tips can short-circuit electronics and catch fire', 'Astronauts kept losing their pencil sharpeners', 'Pencils refused to write upside-down in zero-G', 'Crayons had a better lobbyist'],
            answer: 0,
            rightQuip: 'BOOM! Graphite conducts electricity and wood burns in oxygen-rich cabins—Paul Fisher privately developed the pressurized Space Pen and sold it to BOTH NASA and the USSR!',
            wrongQuip: 'Busted myth! Both space programs ditched pencils because broken graphite tips and dust are huge fire & electrical hazards in zero-G.'
        },
        {
            id: 'q55',
            category: 'Food Labels Lying Again',
            setup: 'Check the fine print before you get too excited at a sushi bar.',
            prompt: 'Most affordable "wasabi" served outside high-end Japanese restaurants is actually dyed green horseradish mixed with what?',
            choices: ['Mustard powder (and starch)', 'Crushed jalapeños', 'Matcha tea', 'Pureed broccoli stems'],
            answer: 0,
            rightQuip: 'HORSERADISH & MUSTARD! Real fresh wasabi root is notoriously finicky to grow and loses its punch ~15 minutes after grating.',
            wrongQuip: 'Spicy deception! Most everyday "wasabi" paste is European horseradish, mustard, and green food coloring.'
        },
        {
            id: 'q56',
            category: 'Shakespearean Innovations',
            setup: 'High school English teachers weren’t exaggerating—this guy invented half our vocabulary.',
            prompt: 'Which delightfully everyday word did William Shakespeare help popularize in print for the very first time?',
            choices: ['"Eyeball" (and "swagger" and "lonely")', '"Selfie"', '"Hamburger"', '"Bluetooth"'],
            answer: 0,
            rightQuip: 'EYEBALL! Plus "bandit," "bedazzled," "uncomfortable," and "wild-goose chase." Man had unmatched linguistic swagger.',
            wrongQuip: 'Exit, pursued by a wrong answer! Shakespeare was among the very first to put "eyeball," "swagger," and "lonely" on paper.'
        },
        {
            id: 'q57',
            category: 'Comic Book Weirdness',
            setup: 'Before cinematic universes made billions, comic writers just threw darts at a wall.',
            prompt: 'Which iconic Marvel superhero was originally printed GRAY in his 1962 debut issue—before ink-printing glitches forced Marvel to turn him green?',
            choices: ['The Incredible Hulk', 'Spider-Man', 'Wolverine', 'Doctor Strange'],
            answer: 0,
            rightQuip: 'HULK SMASH CMYK! Printers couldn’t keep gray consistent from page to page, so Stan Lee switched him to green in issue #2!',
            wrongQuip: 'Don’t make me angry! THE HULK debuted gray in issue #1 until cheap 1962 ink made him look blotchy.'
        },
        {
            id: 'q58',
            category: 'Olympic History Gone Sideways',
            setup: 'The 1904 St. Louis Olympic Marathon sounds like a fever dream written by Monty Python.',
            prompt: 'During the chaotic 1904 Olympic Marathon, runner Fred Lorz crossed the finish line first and was about to get the gold medal before officials realized WHAT?',
            choices: ['He had ridden 11 miles of the course in his manager’s car', 'He accidentally ran the course backwards', 'He swapped places with his twin brother', 'He rode a bicycle wearing roller skates'],
            answer: 0,
            rightQuip: 'UBER PROTOTYPE! Lorz cramped up, hitched an 11-mile car ride, jumped out when the car broke down, and jogged across the finish "as a joke"!',
            wrongQuip: 'Disqualified! Fred Lorz literally caught an 11-mile lift in a car during the most unhinged marathon in Olympic history.'
        },
        {
            id: 'q59',
            category: 'Human Brain Weirdness',
            setup: 'Your brain is basically three raccoons in a trench coat running on glucose.',
            prompt: 'Roughly what percentage of your body’s total energy does your brain hog—despite making up only about 2% of your body weight?',
            choices: ['Around 20%', 'Around 2%', 'Around 65%', 'Less than 1%'],
            answer: 0,
            rightQuip: '20% OF YOUR CALORIES! That means thinking super hard about trivia practically counts as cardio. (Okay, not really.)',
            wrongQuip: 'Brain drain! Your noggin burns roughly 20% of your energy—mostly spent remembering embarrassing things from 2012.'
        },
        {
            id: 'q60',
            category: 'Victorian Era Madness',
            setup: '19th-century high society had zero chill and too much spare time.',
            prompt: 'What bizarre Victorian party trend involved wealthy Brits unwrapping an actual imported artifact in their living room for dinner-party entertainment?',
            choices: ['Ancient Egyptian mummy unwrapping parties', 'Unboxing haunted grandfather clocks', 'Opening sealed Roman soup cans', 'Unfolding 40-foot royal bedsheets'],
            answer: 0,
            rightQuip: 'MUMMY UNWRAPPING PARTIES! Seriously—rich Victorians held literal ticketed soirées to unwrap Egyptian mummies after tea. Wildly cursed.',
            wrongQuip: 'Curse of the wrong guess! Victorians genuinely threw MUMMY UNWRAPPING PARTIES in their parlors. Archaeology was lawless.'
        },
        {
            id: 'q61',
            category: 'Wait, THAT’S A Real Animal?!',
            setup: 'Evolution went to bed early and let the intern design Australia.',
            prompt: 'Which bizarre mammal lays eggs, sweats milk through its skin (no nipples), glows teal under UV light, and packs venomous ankle spurs?',
            choices: ['Platypus', 'Echidna', 'Capybara', 'Honey Badger'],
            answer: 0,
            rightQuip: 'PERRY THE BIO-LUMINESCENT PLATYPUS! When British scientists first saw a preserved one in 1799, they tried to pull off the duck bill thinking it was a hoax.',
            wrongQuip: 'Nope! It’s the PLATYPUS—nature’s spare-parts bin, complete with glowing fur and venomous spurs.'
        },
        {
            id: 'q62',
            category: 'Sitcom Secrets & Behind-the-Scenes',
            setup: 'Your favorite comfort shows almost looked COMPLETELY different.',
            prompt: 'In "The Simpsons," why did creator Matt Groening make the characters bright yellow?',
            choices: ['So channel-surfers flipping past would immediately recognize the show', 'Because the studio ran out of peach paint', 'As a tribute to yellow No. 2 pencils', 'Because Springfield’s nuclear plant leaked'],
            answer: 0,
            rightQuip: 'D’OH-LIGHTFUL! Groening wanted folks rapidly clicking channels with a remote to freeze and say "Whoa, why are they yellow?!" Genius.',
            wrongQuip: 'Eat my shorts! Groening picked bright yellow specifically to stop 1989 channel-surfers dead in their tracks.'
        },
        {
            id: 'q63',
            category: 'Math Tricks That Sound Made Up',
            setup: 'Don’t worry, there is zero algebra required—just pure chaos.',
            prompt: 'In a room of just 23 random people, what are the odds that at least TWO of them share the exact same birthday?',
            choices: ['Just over 50%', 'About 6%', 'Exactly 23%', 'Less than 1%'],
            answer: 0,
            rightQuip: 'THE BIRTHDAY PARADOX! With 23 people there are 253 unique pairs to compare, tipping the odds to 50.7%. Great bar bet!',
            wrongQuip: 'Happy Wrong Birthday! Thanks to the Birthday Paradox, just 23 people gives you a >50% chance of a match.'
        },
        {
            id: 'q64',
            category: 'Art World Scams & Stunts',
            setup: 'Modern art auctions are basically high-stakes comedy clubs.',
            prompt: 'In 2018, moments after Banksy’s painting "Girl with Balloon" sold at Sotheby’s for $1.4 million, what happened to it right in front of the stunned crowd?',
            choices: ['A hidden shredder inside the frame sliced half of it into strips', 'It burst into purple confetti', 'A pigeon flew in and stole it', 'The paint dissolved to reveal a SpongeBob meme'],
            answer: 0,
            rightQuip: 'SHREDDED LIVE! And because the art world is utterly unhinged, the half-shredded piece ("Love is in the Bin") later resold for over $25 MILLION!',
            wrongQuip: 'Cut to ribbons! Banksy hid a remote-controlled SHREDDER inside the frame, instantly multiplying its value.'
        },
        {
            id: 'q65',
            category: 'Tech Names You Never Questioned',
            setup: 'Behind every sleek gadget name is a gloriously nerdy inside joke.',
            prompt: 'Bluetooth wireless technology is literally named after which 10th-century historical figure?',
            choices: ['King Harald "Bluetooth" Gormsson of Denmark, who united Scandinavia', 'A French dentist who loved blueberries', 'A Viking pirate who ate frozen ink', 'The inventor’s blue-tongued Chow Chow dog'],
            answer: 0,
            rightQuip: 'ALL HAIL KING HARALD! Even the Bluetooth logo is a mashup of the Nordic runes for his initials H (ᚼ) and B (ᛒ)!',
            wrongQuip: 'Pairing failed! It’s named after 10th-century Danish King Harald Bluetooth, who united tribes—just like Bluetooth unites devices.'
        },
        {
            id: 'q66',
            category: 'Classic Rock Shenanigans',
            setup: 'Rockstars put weird stuff in backstage contracts for surprisingly smart reasons.',
            prompt: 'Why did Van Halen famously demand a bowl of M&M’s backstage with ALL the brown ones removed?',
            choices: ['As a safety test to prove venues actually read their massive technical rider', 'David Lee Roth was convinced brown dye ruined his high notes', 'Eddie Van Halen lost a bet to Sammy Hagar', 'They only liked primary colors under stage strobes'],
            answer: 0,
            rightQuip: 'GENIUS LOGISTICS! Their massive stage rig could literally collapse a floor—if brown M&M’s showed up, they knew the promoter skipped the safety specs!',
            wrongQuip: 'No brown M&M’s, no cash! It was a clever contract clause to instantly spot promoters who didn’t read the stage safety manual.'
        },
        {
            id: 'q67',
            category: 'High-Brow Literature, Low-Brow Plots',
            setup: 'Strip away the fancy prose and classics sound like soap operas.',
            prompt: 'In Mary Shelley’s original 1818 novel "Frankenstein," what is the Monster’s actual name?',
            choices: ['He doesn’t have one—Frankenstein is the scientist who built him', 'Boris', 'Igor', 'Frank Jr.'],
            answer: 0,
            rightQuip: 'IT’S ALIVE! Calling the monster "Frankenstein" is the fastest way to make an English major twitch—Victor Frankenstein is the doctor!',
            wrongQuip: 'Pitchforks out! The creature has NO name in Shelley’s novel; Victor Frankenstein is the overly ambitious college dropout who made him.'
        },
        {
            id: 'q68',
            category: 'Astronomy Mind-Benders',
            setup: 'Look up at the night sky and prepare to feel wildly insignificant.',
            prompt: 'If you took a single teaspoon of ultra-dense neutron star material and somehow placed it on Earth, roughly how much would it weigh?',
            choices: ['Hundreds of millions to a few billion tons (like Mount Everest)', 'About 50 pounds', 'Roughly the weight of a school bus', 'Less than a marshmallow'],
            answer: 0,
            rightQuip: 'HEAVY SPOONFUL! Neutron stars pack more mass than our Sun into a sphere the size of a city—your kitchen counter would not survive.',
            wrongQuip: 'Crushed by gravity! One teaspoon of neutron star weighs around a BILLION tons—basically a mountain in a spoon.'
        },
        {
            id: 'q69',
            category: 'Sports Oddities & Rules',
            setup: 'You’d think we’d have perfected every ball sport by now.',
            prompt: 'In early basketball (invented by James Naismith in 1891), what did players have to do EVERY SINGLE TIME somebody scored a basket?',
            choices: ['Climb a ladder to fish the ball out of a closed peach basket', 'Bow to the referee and switch jerseys', 'Bounce the ball off the ceiling', 'Blow a brass bugle'],
            answer: 0,
            rightQuip: 'PEACH BASKETS! It took YEARS before somebody finally had the galaxy-brain idea to just cut a hole in the bottom of the basket!',
            wrongQuip: 'Airball! Early hoops were literal closed peach baskets—someone had to grab a ladder after every single bucket.'
        },
        {
            id: 'q70',
            category: 'Snack Food Origin Stories',
            setup: 'Spite is humanity’s greatest engine of culinary innovation.',
            prompt: 'According to famous culinary lore, why did Saratoga chef George Crum slice potatoes paper-thin and fry them crisp in 1853?',
            choices: ['To passive-aggressively troll a picky customer complaining his fries were too thick', 'Because his knife slipped during a snowstorm', 'He ran out of bread for sandwiches', 'To win a wager with Ulysses S. Grant'],
            answer: 0,
            rightQuip: 'PETTY PERFECTION! The customer kept sending fries back for being too thick and soggy—Crum made them too thin to stab with a fork, and the guy LOVED them!',
            wrongQuip: 'Salty miss! Legend says potato chips were born out of pure chef spite toward a fussy diner in Saratoga Springs.'
        },
        {
            id: 'q71',
            category: 'World Geography Plot Twists',
            setup: 'Time to humble your favorite trivia-night know-it-all.',
            prompt: 'Which country on Earth spans the MOST total time zones (counting its overseas territories)?',
            choices: ['France (12 time zones)', 'Russia (11 time zones)', 'United States (11 time zones)', 'China (1 time zone)'],
            answer: 0,
            rightQuip: 'VIVE LES TIME ZONES! Thanks to overseas territories from Tahiti to Réunion to French Guiana, the sun literally never sets on France (12 zones)!',
            wrongQuip: 'Jet-lagged! FRANCE edges out Russia with 12 time zones across its overseas departments and territories!'
        },
        {
            id: 'q72',
            category: 'Hollywood Casting What-Ifs',
            setup: 'Imagine a parallel universe where movie history went totally off the rails.',
            prompt: 'Before Harrison Ford snagged the fedora, which famous 1980s mustache icon was originally cast as Indiana Jones—until his TV contract blocked him?',
            choices: ['Tom Selleck (because of "Magnum, P.I.")', 'Burt Reynolds', 'Danny DeVito', 'Nicolas Cage'],
            answer: 0,
            rightQuip: 'TOM SELLECK! CBS refused to let him shoot "Raiders," and then a writers’ strike delayed "Magnum, P.I." anyway—double heartbreak!',
            wrongQuip: 'Snakes! Why’d it have to be wrong answers?! TOM SELLECK actually won the role first before CBS blocked it.'
        },
        {
            id: 'q73',
            category: 'Tiny Creatures, Huge Flexes',
            setup: 'Do NOT challenge a shrimp to a boxing match.',
            prompt: 'The peacock mantis shrimp punches its prey so absurdly fast that its claw literally does WHAT underwater?',
            choices: ['Boils the water and creates a tiny flash of light (cavitation bubble)', 'Plays an audible trombone note', 'Freezes nearby plankton solid', 'Knocks satellites off course'],
            answer: 0,
            rightQuip: 'SUPERSONIC SEA-PUNCH! Its strike accelerates like a .22-caliber bullet, collapsing water bubbles hot enough to spark light. Pure anime energy.',
            wrongQuip: 'K.O.! A mantis shrimp punches so fast it triggers a collapsing cavitation bubble that momentarily boils water and flashes light!'
        },
        {
            id: 'q74',
            category: 'Language Fails & False Friends',
            setup: 'Never trust a word just because it sounds fancy.',
            prompt: 'What does the delightfully dramatic word "defenestrate" actually mean?',
            choices: ['To throw someone or something out of a window', 'To aggressively cancel a fence permit', 'To remove frosting from a cake', 'To lose a chess match in three moves'],
            answer: 0,
            rightQuip: 'OUT THE WINDOW! Coined specifically because Prague had multiple famous political "Defenestrations" where officials got tossed out windows!',
            wrongQuip: 'Tossed right out the trivia window! "Defenestrate" literally means throwing someone or something out a window.'
        },
        {
            id: 'q75',
            category: 'Board Games & Military Secrets',
            setup: 'Turns out game night once helped outsmart actual prison guards.',
            prompt: 'During World War II, British intelligence secretly hid real silk maps, compasses, and cash inside special editions of WHICH board game sent to POW camps?',
            choices: ['Monopoly', 'Battleship', 'Clue', 'Candy Land'],
            answer: 0,
            rightQuip: 'GET OUT OF JAIL FREE — LITERALLY! Waddingtons printed secret escape kits inside Monopoly boards marked with a tiny red dot on Free Parking!',
            wrongQuip: 'Go straight to trivia jail! British intelligence smuggled silk maps and real currency inside special WWII MONOPOLY sets.'
        },
        {
            id: 'q76',
            category: 'Inventors Who Hated Their Own Creations',
            setup: 'Imagine inventing something iconic and immediately saying "Wait, take it back."',
            prompt: 'Which ultra-annoying internet advertising invention did developer Ethan Zuckerman publicly apologize to the entire world for creating in 2014?',
            choices: ['The pop-up ad', 'Autoplay elevator music', 'Comic Sans MS', 'The "Reply All" button'],
            answer: 0,
            rightQuip: 'THE POP-UP AD! He invented it at Tripod.com so a car company’s ad wouldn’t appear directly on a spicy webpage—and accidentally cursed the web forever.',
            wrongQuip: 'Blocked! Ethan Zuckerman wrote a whole essay apologizing to humanity for inventing the POP-UP AD.'
        },
        {
            id: 'q77',
            category: 'Ancient Inventions That Were Way Too Ahead',
            setup: 'Ancient Greeks didn’t have smartphones, yet they still out-engineered my smart fridge.',
            prompt: 'Pulled from a 2,000-year-old shipwreck, the mysterious bronze "Antikythera mechanism" is widely considered the world’s oldest known WHAT?',
            choices: ['Analog computer (predicting eclipses and planets)', 'Automatic espresso brewer', 'Mechanical slot machine', 'Wind-up alarm clock'],
            answer: 0,
            rightQuip: 'ANCIENT ANALOG COMPUTER! Packed with over 30 precision bronze gears—it tracked lunar phases, eclipses, and even the Olympic Games schedule!',
            wrongQuip: 'Gear-grinding miss! The Antikythera mechanism was a 2,000-year-old Greek ANALOG COMPUTER for astronomy.'
        },
        {
            id: 'q78',
            category: 'Music Theory Meets Chaos',
            setup: 'Composer John Cage walked onstage in 1952, sat at a piano, and blew everyone’s minds.',
            prompt: 'What happens during the entire performance of John Cage’s famous avant-garde composition "4′33″"?',
            choices: ['The musicians play ZERO notes—just 4 minutes and 33 seconds of ambient silence', 'Every instrument plays one single C-sharp note loudly', 'The orchestra plays Beethoven completely backwards', 'The pianist aggressively tunes one string'],
            answer: 0,
            rightQuip: 'SHHH—THAT’S ART! The whole point is that the room’s coughs, AC hum, and awkward shuffling ARE the music. Easiest sheet music ever!',
            wrongQuip: 'Awkward silence! In "4′33″," performers don’t play a single note—making the audience’s confused throat-clearing the soundtrack.'
        },
        {
            id: 'q79',
            category: 'Botany’s Biggest Overachievers',
            setup: 'Forget skyscrapers—plants have been flexing on us for millennia.',
            prompt: 'What is the world’s largest living organism by mass—an 80,000-year-old interconnected grove in Utah named "Pando"?',
            choices: ['A single clonal colony of quaking aspen trees sharing one root system', 'A giant subterranean potato', 'A 400-foot redwood with Wi-Fi', 'A floating island of kelp'],
            answer: 0,
            rightQuip: 'PANDO THE TREMBLING GIANT! Over 40,000 genetically identical aspen trunks weighing ~6,000 metric tons, all wired into one massive root system!',
            wrongQuip: 'Barking up the wrong tree! Pando is one giant interconnected QUAKING ASPEN colony in Utah.'
        },
        {
            id: 'q80',
            category: 'Historical Near-Misses & Weird Jobs',
            setup: 'Before iPhone alarms, waking up for a factory shift was a whole gig economy.',
            prompt: 'In industrial Britain and Ireland, what did a professional "knocker-upper" get paid to do every morning?',
            choices: ['Tap on workers’ upstairs bedroom windows with a long bamboo pole or pea-shooter', 'Yell motivational quotes through a megaphone', 'Bang two frying pans outside the mayor’s house', 'Deliver lukewarm tea straight into bed'],
            answer: 0,
            rightQuip: 'HUMAN SNOOZE BUTTON! And yes, people constantly wondered: "Wait, who wakes up the knocker-upper?" (Answer: they stayed awake all night!)',
            wrongQuip: 'Overslept! A knocker-upper tapped on workers’ windows with a long stick—or shot dried peas at the glass!'
        },
        {
            id: 'q81',
            category: 'TV & Film Props With Secret Lives',
            setup: 'Movie prop masters are masters of duct tape and grocery-store illusions.',
            prompt: 'In Alfred Hitchcock’s black-and-white classic "Psycho" (1960), what delicious kitchen staple doubled as blood in the iconic shower scene?',
            choices: ['Bosco chocolate syrup', 'Tomato soup', 'Cherry pie filling', 'Soy sauce'],
            answer: 0,
            rightQuip: 'CHOCOLATE SYRUP! Because the film was black-and-white, red fake blood looked too pale—chocolate syrup had the perfect creepy dark sheen!',
            wrongQuip: 'Scary miss! Hitchcock used BOSCO CHOCOLATE SYRUP because it photographed way darker and creepier in black-and-white.'
        },
        {
            id: 'q82',
            category: 'Psychology Tricks You Fall For Daily',
            setup: 'Your brain is basically a hype-man that refuses to admit when it’s clueless.',
            prompt: 'What is the famous cognitive bias where people with VERY low skill in a subject wildly OVERESTIMATE how awesome they are at it?',
            choices: ['The Dunning-Kruger effect', 'The Mandela effect', 'The Streisand effect', 'The Pavlovian swagger'],
            answer: 0,
            rightQuip: 'DUNNING-KRUGER! A.k.a. every internet comment section since 1995. (Good thing YOU actually knew it!)',
            wrongQuip: 'Oh the sweet irony! That’s the DUNNING-KRUGER EFFECT—maximum confidence paired with minimum actual knowledge.'
        },
        {
            id: 'q83',
            category: 'Nintendo’s Wild Pre-Video-Game Past',
            setup: 'Long before Switch consoles, Nintendo tried literally EVERY business model.',
            prompt: 'When Nintendo was first founded in Kyoto in 1889, what product did it originally manufacture?',
            choices: ['Handmade Japanese playing cards (Hanafuda)', 'Clockwork robot samurai', 'Bicycles with square wheels', 'Electric rice cookers'],
            answer: 0,
            rightQuip: 'HANAFUDA CARDS! Later they also dabbled in instant rice, taxi services, and vacuum cleaners before hitting gold with arcade games!',
            wrongQuip: 'Bad hand! Nintendo started in 1889 making handmade HANAFUDA playing cards—almost a century before Mario jumped a barrel!'
        },
        {
            id: 'q84',
            category: 'Weird Medicine of Yesteryear',
            setup: 'Thank modern doctors every day that you weren’t born in 1830.',
            prompt: 'In the 1830s, physician John Cook Bennett briefly marketed WHICH everyday condiment as a miracle cure-all medicine sold in pill form?',
            choices: ['Ketchup (tomato extract)', 'Ranch dressing', 'Relish', 'Barbecue glaze'],
            answer: 0,
            rightQuip: 'DR. KETCHUP’S TOMATO PILLS! Claimed to cure diarrhea, indigestion, and jaundice—until rival pill-makers exposed the hype.',
            wrongQuip: 'No miracle cure for that score! In the 1830s, KETCHUP was literally hyped as a medicinal pill for stomach troubles.'
        },
        {
            id: 'q85',
            category: 'Space Oddities & Cosmic Trivia',
            setup: 'Pack snacks—it takes a while for sunlight to commute.',
            prompt: 'Roughly how long does it take a beam of light leaving the Sun’s surface to reach your eyeballs here on Earth?',
            choices: ['About 8 minutes and 20 seconds', 'Instantaneously (0.01 seconds)', 'About 45 minutes', 'Nearly 6 hours'],
            answer: 0,
            rightQuip: '8 MINUTES, 20 SECONDS! Which means if the Sun suddenly vanished, you’d get eight extra blissfully ignorant minutes to finish your coffee.',
            wrongQuip: 'Left in the dark! Sunlight takes roughly 8 MINUTES AND 20 SECONDS to cross 93 million miles to Earth.'
        },
        {
            id: 'q86',
            category: 'Pop Culture Coincidences',
            setup: 'Time feels totally fake once you line these dates up.',
            prompt: 'Which famous Hollywood blockbuster debuted in theaters in 1977—the EXACT same year France performed its very last execution by guillotine?',
            choices: ['Star Wars (Episode IV)', 'Jurassic Park', 'The Matrix', 'E.T. the Extra-Terrestrial'],
            answer: 0,
            rightQuip: 'LIGHTSABERS & GUILLOTINES! Both happened in 1977—history’s timeline really refuses to stay in its lane.',
            wrongQuip: 'Off with that guess! STAR WARS hit theaters in May 1977, four months before France’s final guillotine execution in September 1977!'
        },
        {
            id: 'q87',
            category: 'Etymology Plot Twists',
            setup: 'Some words started out with completely different jobs.',
            prompt: 'The tech term "debugging" got super famous in 1947 after Grace Hopper’s computer team taped what ACTUAL creature into their Harvard Mark II logbook?',
            choices: ['A real dead moth stuck inside a relay switch', 'A tiny praying mantis', 'A confused house spider', 'A shiny beetle named Larry'],
            answer: 0,
            rightQuip: 'LITERAL MOTH! They taped it right into the notebook with the caption: "First actual case of bug being found." Iconic nerd history!',
            wrongQuip: 'Syntax error! Grace Hopper’s team pulled a real MOTH out of a Harvard relay switch and taped it right into the log.'
        },
        {
            id: 'q88',
            category: 'Fine Art Hidden Details',
            setup: 'Art historians basically spend their careers zooming in to 400% on old oil paintings.',
            prompt: 'Why is the Mona Lisa famously missing her eyebrows and eyelashes today?',
            choices: ['Centuries of over-enthusiastic cleaning faded them away (plus 16th-century fashion)', 'Leonardo forgot to finish her face before lunch', 'Napoleon accidentally smudged them', 'They were painted on the back by mistake'],
            answer: 0,
            rightQuip: 'HIGH-RES SCANS CONFIRMED IT! Engineer Pascal Cotte’s multispectral scans found tiny traces of her original eyelashes and brows faded by past cleanings!',
            wrongQuip: 'Raised eyebrows! High-resolution scans revealed Da Vinci DID paint them—centuries of harsh restoration cleaning wore them away.'
        },
        {
            id: 'q89',
            category: 'Music Milestones',
            setup: 'MTV launched at 12:01 AM on August 1, 1981, and instantly predicted its own future.',
            prompt: 'What prophetically titled song was the VERY FIRST music video ever broadcast on MTV?',
            choices: ['"Video Killed the Radio Star" by The Buggles', '"Take On Me" by a-ha', '"Billie Jean" by Michael Jackson', '"Money for Nothing" by Dire Straits'],
            answer: 0,
            rightQuip: 'VIDEO KILLED THE RADIO STAR! (Fun bonus: a young Hans Zimmer actually pops up briefly playing keyboards in that video!)',
            wrongQuip: 'Static on channel 42! MTV opened with The Buggles’ "VIDEO KILLED THE RADIO STAR" — maximum on-the-nose energy.'
        },
        {
            id: 'q90',
            category: 'Unbelievable Geography Technicalities',
            setup: 'Grab your passport—this border makes zero sense.',
            prompt: 'How many total countries does the massive continent of Antarctica officially belong to?',
            choices: ['Zero—it is governed internationally as a scientific reserve under the Antarctic Treaty', 'Two (Norway and Argentina)', 'One (Australia)', 'Seven (rotating custody every Tuesday)'],
            answer: 0,
            rightQuip: 'ZERO COUNTRIES! Several nations have overlapping claims on paper, but the 1959 Antarctic Treaty freezes all sovereignty claims for peaceful science.',
            wrongQuip: 'Frozen out! Antarctica belongs to ZERO countries—it’s protected as a peaceful global science zone (and penguin paradise).'
        },
        {
            id: 'q91',
            category: 'Animal Kingdom Speed & Chaos',
            setup: 'Stop assuming the cheetah owns every speed trophy on Earth.',
            prompt: 'When diving from high altitude to strike prey, what is the FASTEST animal on the entire planet (clocking over 200 mph)?',
            choices: ['Peregrine falcon', 'Cheetah', 'Sailfish', 'Toddler holding your car keys'],
            answer: 0,
            rightQuip: 'PEREGRINE FALCON! Its high-speed stoop tops 240 mph—complete with special nostril cones so its lungs don’t explode at dive speed!',
            wrongQuip: 'Too slow! The PEREGRINE FALCON dives at 200+ mph, leaving land cheetahs (~70 mph) in the dust.'
        },
        {
            id: 'q92',
            category: 'Medieval & Renaissance Quirks',
            setup: 'Turns out the Renaissance had some hilariously petty rivalry drama.',
            prompt: 'Who painted the jaw-dropping ceiling of the Sistine Chapel—despite loudly insisting the whole time "I am NOT a painter, I’m a sculptor!"?',
            choices: ['Michelangelo', 'Leonardo da Vinci', 'Donatello', 'Bob Ross'],
            answer: 0,
            rightQuip: 'MICHELANGELO! He was SO miserable craning his neck for four years that he literally wrote a snarky poem complaining about paint dripping onto his face!',
            wrongQuip: 'Wrong Ninja Turtle! It was MICHELANGELO—who grumbled the entire four years while painting one of humanity’s greatest masterpieces.'
        },
        {
            id: 'q93',
            category: 'Sweet Science & Kitchen Chemistry',
            setup: 'Check the expiration date on your pantry staples—then throw away the calendar.',
            prompt: 'Which delicious natural food found in 3,000-year-old ancient Egyptian tombs was STILL completely edible and unspoiled?',
            choices: ['Honey', 'Dried figs', 'Olive oil', 'Aged sourdough'],
            answer: 0,
            rightQuip: 'ETERNAL HONEY! Low moisture, high acidity, and natural hydrogen peroxide make sealed honey practically immortal. Bacteria hate this one trick!',
            wrongQuip: 'Stale guess! Pure sealed HONEY practically never spoils—archaeologists found 3,000-year-old pots still edible in Egyptian tombs.'
        },
        {
            id: 'q94',
            category: 'Movie Trivia Flexes',
            setup: 'Before Oscars were pure glitz, they handed out some wildly specific trophies.',
            prompt: 'In 1939, Walt Disney received one full-sized Oscar statuette AND seven adorable miniature ones for WHICH groundbreaking animated feature?',
            choices: ['Snow White and the Seven Dwarfs', 'Pinocchio', 'Fantasia', 'Bambi'],
            answer: 0,
            rightQuip: 'ONE BIG OSCAR + SEVEN TINY ONES! Presented to Walt by Shirley Temple herself for pioneering feature-length animation!',
            wrongQuip: 'Mirror, mirror says WRONG! Walt Disney got one regular Oscar plus seven mini Oscars for SNOW WHITE AND THE SEVEN DWARFS.'
        },
        {
            id: 'q95',
            category: 'Philosophy Burn Book',
            setup: 'Ancient Greek philosophers were basically undefeated stand-up hecklers.',
            prompt: 'When Plato famously defined a human being as a "featherless biped," how did professional troll Diogenes instantly wreck his lecture?',
            choices: ['He plucked a chicken, ran into Plato’s Academy, and yelled "Behold! A man!"', 'He brought in a penguin wearing a toga', 'He stood on his hands for three hours', 'He handed Plato a kangaroo'],
            answer: 0,
            rightQuip: 'BEHOLD, PLATO’S MAN! Plato immediately had to patch his definition to add "...with broad, flat nails." Peak ancient shitposting!',
            wrongQuip: 'Out-trolled! Diogenes literally barged in waving a PLUCKED CHICKEN and shouted "Behold! Plato’s man!"'
        },
        {
            id: 'q96',
            category: 'Weird Body Parts You Forgot Have Names',
            setup: 'You’ve stared at this thing in the mirror your whole life without knowing its name.',
            prompt: 'What is the real anatomical name for that cute little vertical groove right between your nose and your upper lip?',
            choices: ['The philtrum', 'The aglet', 'The glabella', 'The snoot-chute'],
            answer: 0,
            rightQuip: 'THE PHILTRUM! (Bonus vocab: the space between your eyebrows is the glabella, and the plastic tip of your shoelace is an aglet!)',
            wrongQuip: 'Right under your nose! That groove is called the PHILTRUM. (Though "snoot-chute" deserves a dictionary campaign.)'
        },
        {
            id: 'q97',
            category: 'Toy Box History',
            setup: 'Half of our childhood toys started life as serious industrial engineering flops.',
            prompt: 'Play-Doh was originally invented in the 1930s NOT for kids, but as a putty designed to clean WHAT?',
            choices: ['Coal soot off household wallpaper', 'Grease off battleship cannons', 'Chalk off classroom blackboards', 'Wax off bowling alleys'],
            answer: 0,
            rightQuip: 'WALLPAPER CLEANER! When homes switched from coal to natural gas heat, sales tanked—until a preschool teacher started using it for crafts!',
            wrongQuip: 'Squished! Play-Doh started as WALLPAPER CLEANER to wipe coal soot off walls before kids saved the company.'
        },
        {
            id: 'q98',
            category: 'Musical Instrument Misnomers',
            setup: 'Whoever named instruments had a severe allergy to accuracy.',
            prompt: 'Despite its name, in which country was the classic "French horn" actually developed into its modern valved concert form?',
            choices: ['Germany', 'Spain', 'Canada', 'Brazil'],
            answer: 0,
            rightQuip: 'GERMANY! English speakers kept calling it "French horn" after French hunting horns, even though German makers invented the modern valved design!',
            wrongQuip: 'Flat note! The modern concert French horn was primarily developed in GERMANY (making its name pure orchestral gaslighting).'
        },
        {
            id: 'q99',
            category: 'Sci-Fi & Tech Crossover',
            setup: 'Science fiction writers basically hand engineers their to-do lists.',
            prompt: 'Which iconic 1960s TV show inspired Motorola engineer Martin Cooper while developing the world’s first handheld mobile phone in 1973?',
            choices: ['Star Trek (Captain Kirk’s communicator)', 'The Jetsons', 'Get Smart (the shoe phone)', 'Doctor Who'],
            answer: 0,
            rightQuip: 'BEAM ME A SIGNAL! Martin Cooper even placed his very first 1973 brick-phone call directly to his rival at Bell Labs just to flex on him!',
            wrongQuip: 'Dropped call! Martin Cooper cited Captain Kirk’s STAR TREK communicator as a major inspiration for the first mobile phone.'
        },
        {
            id: 'q100',
            category: 'Ocean Depth Nightmare Fuel',
            setup: 'Space gets all the press, while Earth’s basement stays totally mysterious.',
            prompt: 'If you dropped Mount Everest straight into the deepest known spot in the ocean (Challenger Deep in the Mariana Trench), what would happen to its peak?',
            choices: ['Its summit would STILL be more than a mile underwater', 'It would poke 2,000 feet above the waves', 'It would sit flush right at sea level', 'It would bounce right back up'],
            answer: 0,
            rightQuip: 'OVER A MILE UNDERWATER! Challenger Deep plunges ~36,000 feet deep versus Everest’s ~29,032 feet—still leaving over a mile of dark ocean overhead!',
            wrongQuip: 'Sunk! Everest’s peak would still lie OVER A MILE beneath the waves inside Challenger Deep!'
        },
        {
            id: 'q101',
            category: 'Comic Strips & Newspapers',
            setup: 'Sunday funnies had surprisingly strict creative guardrails.',
            prompt: 'Why did "Calvin and Hobbes" creator Bill Watterson famously turn down hundreds of millions of dollars in merchandise licensing deals?',
            choices: ['He refused to let plush toys and ads cheapen the strip’s spirit and characters', 'He lost the copyright paperwork in a move', 'Only Hobbes was allowed to sign contracts', 'He hated plush tigers'],
            answer: 0,
            rightQuip: 'ULTIMATE INTEGRITY! Watterson never licensed Calvin or Hobbes (meaning every bumper sticker you’ve ever seen is a total bootleg!).',
            wrongQuip: 'No deal! Bill Watterson turned down fortunes because he believed licensing would ruin the magic of Calvin and Hobbes.'
        },
        {
            id: 'q102',
            category: 'Weird Currency & Economics',
            setup: 'Before Apple Pay, people traded with literally whatever was lying around.',
            prompt: 'The English word "salary" traces straight back to the Latin word "salarium," originally linked to allowances for buying WHAT kitchen essential?',
            choices: ['Salt', 'Olive oil', 'Peppercorns', 'Bread yeast'],
            answer: 0,
            rightQuip: 'WORTH YOUR SALT! Salt preserved food before refrigeration, making it crucial enough to name our paychecks thousands of years later.',
            wrongQuip: 'Not worth your salt! "Salary" comes from Latin "salarium," tied to SALT allowances in ancient Rome.'
        },
        {
            id: 'q103',
            category: 'Cinema Sound Design Magic',
            setup: 'Next time a movie sounds awesome, picture a guy in a studio hitting a cabbage.',
            prompt: 'Sound designer Ben Burtt created the iconic booming hum of a "Star Wars" lightsaber by combining an old film projector motor with WHAT?',
            choices: ['Interference from a microphone held near an old picture-tube TV', 'A vacuum cleaner taped to a tuba', 'Swinging a garden hose over a fan', 'An electric toothbrush inside a soup pot'],
            answer: 0,
            rightQuip: 'VMMM-KWSSSH! He blended a 35mm projector hum with CRT TV buzz, then waved a mic past a speaker to create that legendary Doppler swoosh!',
            wrongQuip: 'Lightsaber stalled! Ben Burtt fused a 35mm film projector motor with static buzz from an old CRT television.'
        },
        {
            id: 'q104',
            category: 'Historical Battles That Lasted Less Than Lunch',
            setup: 'Some wars drag on for a century; others wrap up before the popcorn finishes.',
            prompt: 'Roughly how long did the shortest recorded war in history—the Anglo-Zanzibar War of 1896—last from first shot to surrender?',
            choices: ['Between 38 and 45 minutes', 'Six hours', 'Three days', 'Fourteen seconds'],
            answer: 0,
            rightQuip: '38 TO 45 MINUTES! Shorter than an episode of prestige TV—British warships shelled the palace at 9:02 AM and the flag dropped by 9:40 AM.',
            wrongQuip: 'Blink and you missed it! The 1896 Anglo-Zanzibar War lasted just 38 TO 45 MINUTES—history’s speedrun.'
        },
        {
            id: 'q105',
            category: 'Everyday Physics Flexes',
            setup: 'Your favorite playground ride secretly doubles as a physics demonstration.',
            prompt: 'Why is the Eiffel Tower actually up to 6 inches TALLER during a hot Paris summer than in the middle of winter?',
            choices: ['Thermal expansion causes its iron beams to stretch in the heat', 'Tourists stack extra croissants on top', 'The Seine River pushes the foundation upward', 'Fresh coats of summer paint add six inches'],
            answer: 0,
            rightQuip: 'THERMAL EXPANSION! Puddle iron stretches in summer heat—and the tower even leans slightly away from the sun as the sunny side expands!',
            wrongQuip: 'Shrinkage! Summer heat makes the Eiffel Tower’s iron structure expand up to 6 inches via THERMAL EXPANSION.'
        },
        {
            id: 'q106',
            category: 'Chess Grandmaster Chaos',
            setup: 'People think chess is calm and quiet—clearly they’ve never seen tournament drama.',
            prompt: 'How many total squares (counting ALL sizes—1×1, 2×2, all the way up to 8×8) are actually hidden on a standard chessboard?',
            choices: ['204 squares', '64 squares', '128 squares', '100 squares'],
            answer: 0,
            rightQuip: '204 SQUARES! 64 (1×1) + 49 (2×2) + 36 + 25 + 16 + 9 + 4 + 1 = 204! Checkmate to every riddle-lover in the room!',
            wrongQuip: 'Fell into the riddle trap! There are 64 tiny squares, sure—but counting all 2×2 through 8×8 squares gives 204 TOTAL!'
        },
        {
            id: 'q107',
            category: 'Literature’s Wildest Writing Habits',
            setup: 'Next time you procrastinate, at least you aren’t doing THIS.',
            prompt: 'How did French novelist Honoré de Balzac fuel his famously frantic marathon writing sessions?',
            choices: ['Drinking up to 50 cups of super-strong black coffee a day', 'Writing upside-down in a hammock', 'Only typing during thunderstorms', 'Eating nothing but raw onions'],
            answer: 0,
            rightQuip: '50 CUPS OF COFFEE A DAY! He wrote 90+ novels and literally penned an essay on coffee’s terrifying buzz. Man vibrated through walls.',
            wrongQuip: 'Needs more caffeine! Balzac powered his writing marathons with up to 50 CUPS OF COFFEE A DAY.'
        },
        {
            id: 'q108',
            category: 'Pop Culture Time Capsule',
            setup: 'Final check on whether your brain stores useful facts or pure delightful nonsense.',
            prompt: 'What is the ONLY official U.S. state whose name can be typed using just a SINGLE row of a standard QWERTY keyboard?',
            choices: ['Alaska (middle row only!)', 'Ohio', 'Texas', 'Utah'],
            answer: 0,
            rightQuip: 'A-L-A-S-K-A! Every single letter sits right on the home row! (And "TYPEWRITER" fits on the top row—you’re welcome for that party trick!)',
            wrongQuip: 'Check your fingertips! A-L-A-S-K-A is typed entirely on the middle QWERTY row—try it right now!'
        }
    ];

    const DIS_OR_DAT_SETS = [
        {
            id: 'dod_ikea_elf',
            title: 'IKEA FURNITURE OR TOLKIEN ELF?',
            subtitle: 'One holds your sweaters; the other defends Middle-earth.',
            leftLabel: 'IKEA',
            rightLabel: 'TOLKIEN ELF',
            items: [
                { text: 'GLORFINDEL', side: 'right' },
                { text: 'KALLAX', side: 'left' },
                { text: 'POÄNG', side: 'left' },
                { text: 'CELEBORN', side: 'right' },
                { text: 'MALM', side: 'left' },
                { text: 'ECTHELION', side: 'right' },
                { text: 'HEMNES', side: 'left' }
            ]
        },
        {
            id: 'dod_metal_med',
            title: 'METAL BAND OR PRESCRIPTION DRUG?',
            subtitle: 'Ask your doctor if headbanging is right for you.',
            leftLabel: 'METAL BAND',
            rightLabel: 'MEDICATION',
            items: [
                { text: 'SKYRIZI', side: 'right' },
                { text: 'MASTODON', side: 'left' },
                { text: 'XELJANZ', side: 'right' },
                { text: 'GOJIRA', side: 'left' },
                { text: 'OPETH', side: 'left' },
                { text: 'OTEZLA', side: 'right' },
                { text: 'MESHUGGAH', side: 'left' }
            ]
        },
        {
            id: 'dod_cheese_sw',
            title: 'FRENCH CHEESE OR STAR WARS ALIEN?',
            subtitle: 'Both can smell alarming in a Mos Eisley cantina.',
            leftLabel: 'FRENCH CHEESE',
            rightLabel: 'STAR WARS',
            items: [
                { text: 'BIB FORTUNA', side: 'right' },
                { text: 'REBLOCHON', side: 'left' },
                { text: 'CAMEMBERT', side: 'left' },
                { text: 'BOSSK', side: 'right' },
                { text: 'ROQUEFORT', side: 'left' },
                { text: 'SALACIOUS CRUMB', side: 'right' },
                { text: 'ÉPOISSES', side: 'left' }
            ]
        },
        {
            id: 'dod_animal_poke',
            title: 'REAL ANIMAL OR POKÉMON?',
            subtitle: 'One lives in the wild; the other lives in a plastic orb.',
            leftLabel: 'REAL ANIMAL',
            rightLabel: 'POKÉMON',
            items: [
                { text: 'PANGOLIN', side: 'left' },
                { text: 'GARCHOMP', side: 'right' },
                { text: 'AXOLOTL', side: 'left' },
                { text: 'QUAGSIRE', side: 'right' },
                { text: 'OKAPI', side: 'left' },
                { text: 'MIMIKYU', side: 'right' },
                { text: 'FOSSA', side: 'left' }
            ]
        },
        {
            id: 'dod_code_coffee',
            title: 'CODING LANGUAGE OR COFFEE ORDER?',
            subtitle: 'Both are consumed exclusively at 2:00 AM.',
            leftLabel: 'CODE',
            rightLabel: 'COFFEE',
            items: [
                { text: 'CORTADO', side: 'right' },
                { text: 'HASKELL', side: 'left' },
                { text: 'RISTRETTO', side: 'right' },
                { text: 'ERLANG', side: 'left' },
                { text: 'AFFOGATO', side: 'right' },
                { text: 'CLOJURE', side: 'left' },
                { text: 'MACCHIATO', side: 'right' }
            ]
        },
        {
            id: 'dod_war_python',
            title: 'REAL HISTORICAL WAR OR MONTY PYTHON?',
            subtitle: 'History is genuinely too absurd to make up.',
            leftLabel: 'REAL WAR',
            rightLabel: 'MONTY PYTHON',
            items: [
                { text: 'WAR OF JENKINS’ EAR', side: 'left' },
                { text: 'FISH-SLAPPING DANCE', side: 'right' },
                { text: 'THE PASTRY WAR', side: 'left' },
                { text: 'MINISTRY OF SILLY WALKS', side: 'right' },
                { text: 'THE PIG WAR (1859)', side: 'left' },
                { text: 'DEAD PARROT SKETCH', side: 'right' },
                { text: 'WAR OF THE BUCKET', side: 'left' }
            ]
        },
        {
            id: 'dod_town_game',
            title: 'REAL U.S. TOWN OR BOARD GAME?',
            subtitle: 'Pack a suitcase or clear off the dining table.',
            leftLabel: 'REAL TOWN',
            rightLabel: 'BOARD GAME',
            items: [
                { text: 'BORING, OREGON', side: 'left' },
                { text: 'TWILIGHT IMPERIUM', side: 'right' },
                { text: 'CHICKEN, ALASKA', side: 'left' },
                { text: 'WINGSPAN', side: 'right' },
                { text: 'WHY, ARIZONA', side: 'left' },
                { text: 'TERRAFORMING MARS', side: 'right' },
                { text: 'TRUTH OR CONSEQUENCES, NM', side: 'left' }
            ]
        },
        // === 9 NEW DIS OR DAT SETS ===
        {
            id: 'dod_composer_pasta',
            title: 'CLASSICAL COMPOSER OR ITALIAN PASTA?',
            subtitle: 'One shreds a violin; the other holds marinara sauce.',
            leftLabel: 'COMPOSER',
            rightLabel: 'PASTA',
            items: [
                { text: 'PAGANINI', side: 'left' },
                { text: 'STROZZAPRETI', side: 'right' },
                { text: 'ROSSINI', side: 'left' },
                { text: 'ORECCHIETTE', side: 'right' },
                { text: 'SCARLATTI', side: 'left' },
                { text: 'CAVATAPPI', side: 'right' },
                { text: 'BOCCHERINI', side: 'left' }
            ]
        },
        {
            id: 'dod_fruit_trek',
            title: 'EXOTIC FRUIT OR STAR TREK SPECIES?',
            subtitle: 'Boldly slice where no smoothie has gone before.',
            leftLabel: 'FRUIT',
            rightLabel: 'STAR TREK',
            items: [
                { text: 'RAMBUTAN', side: 'left' },
                { text: 'CARDASSIAN', side: 'right' },
                { text: 'DURIAN', side: 'left' },
                { text: 'FERENGI', side: 'right' },
                { text: 'CHERIMOYA', side: 'left' },
                { text: 'ANDORIAN', side: 'right' },
                { text: 'JABUTICABA', side: 'left' }
            ]
        },
        {
            id: 'dod_phobia_spell',
            title: 'REAL PHOBIA OR HARRY POTTER SPELL?',
            subtitle: 'Either call a therapist or wave a wand aggressively.',
            leftLabel: 'REAL PHOBIA',
            rightLabel: 'HP SPELL',
            items: [
                { text: 'TRYPOPHOBIA', side: 'left' },
                { text: 'EXPELLIARMUS', side: 'right' },
                { text: 'NOMOPHOBIA', side: 'left' },
                { text: 'WINGARDIUM LEVIOSA', side: 'right' },
                { text: 'ABLUTOPHOBIA', side: 'left' },
                { text: 'EXPECTO PATRONUM', side: 'right' },
                { text: 'ARACHIBUTYROPHOBIA', side: 'left' }
            ]
        },
        {
            id: 'dod_element_marvel',
            title: 'REAL ELEMENT OR MARVEL METAL?',
            subtitle: 'Periodic table nerd or comic-shop regular?',
            leftLabel: 'REAL ELEMENT',
            rightLabel: 'MARVEL METAL',
            items: [
                { text: 'PRASEODYMIUM', side: 'left' },
                { text: 'VIBRANIUM', side: 'right' },
                { text: 'YTTERBIUM', side: 'left' },
                { text: 'ADAMANTIUM', side: 'right' },
                { text: 'MOLYBDENUM', side: 'left' },
                { text: 'URU', side: 'right' },
                { text: 'DYSPROSIUM', side: 'left' }
            ]
        },
        {
            id: 'dod_bond_cologne',
            title: 'BOND VILLAIN OR FANCY COLOGNE?',
            subtitle: 'Both cost $200 and smell faintly of secret lairs.',
            leftLabel: 'BOND VILLAIN',
            rightLabel: 'COLOGNE',
            items: [
                { text: 'AURIC GOLDFINGER', side: 'left' },
                { text: 'ACQUA DI GIÒ', side: 'right' },
                { text: 'ERNST BLOFELD', side: 'left' },
                { text: 'BLEU DE CHANEL', side: 'right' },
                { text: 'FRANCISCO SCARAMANGA', side: 'left' },
                { text: 'SAUVAGE ELIXIR', side: 'right' },
                { text: 'LE CHIFFRE', side: 'left' }
            ]
        },
        {
            id: 'dod_nasa_hairmetal',
            title: 'NASA MISSION OR 80s HAIR METAL BAND?',
            subtitle: 'One launches into deep space; the other launches into spandex.',
            leftLabel: 'NASA MISSION',
            rightLabel: '80s METAL',
            items: [
                { text: 'CASSINI-HUYGENS', side: 'left' },
                { text: 'RATT', side: 'right' },
                { text: 'NEW HORIZONS', side: 'left' },
                { text: 'DOKKEN', side: 'right' },
                { text: 'PARKER SOLAR PROBE', side: 'left' },
                { text: 'CINDERELLA', side: 'right' },
                { text: 'JUNO', side: 'left' }
            ]
        },
        {
            id: 'dod_olympic_fake',
            title: 'REAL PAST OLYMPIC EVENT OR TOTAL BALONEY?',
            subtitle: 'Early Olympic committees really just approved anything.',
            leftLabel: 'REAL OLYMPIC',
            rightLabel: 'TOTAL FAKE',
            items: [
                { text: 'TUG OF WAR', side: 'left' },
                { text: 'SPEED-NAPPING', side: 'right' },
                { text: 'SOLO SYNC SWIMMING', side: 'left' },
                { text: 'LAWN-MOWER RACING', side: 'right' },
                { text: 'LIVE PIGEON SHOOTING', side: 'left' },
                { text: 'UNDERWATER CHESS BOXING', side: 'right' },
                { text: 'TOWN PLANNING (ART)', side: 'left' }
            ]
        },
        {
            id: 'dod_dino_transformer',
            title: 'REAL DINOSAUR OR TRANSFORMER?',
            subtitle: 'Prehistoric fossil or 1980s toy commercial?',
            leftLabel: 'REAL DINO',
            rightLabel: 'TRANSFORMER',
            items: [
                { text: 'ANKYLOSAURUS', side: 'left' },
                { text: 'STARSCREAM', side: 'right' },
                { text: 'DEINONYCHUS', side: 'left' },
                { text: 'SOUNDWAVE', side: 'right' },
                { text: 'BARYONYX', side: 'left' },
                { text: 'DEVASTATOR', side: 'right' },
                { text: 'IRRITATOR', side: 'left' }
            ]
        },
        {
            id: 'dod_derby_pony',
            title: 'KENTUCKY DERBY WINNER OR MY LITTLE PONY?',
            subtitle: 'High-stakes horse racing meets pastel friendship magic.',
            leftLabel: 'DERBY CHAMP',
            rightLabel: 'LITTLE PONY',
            items: [
                { text: 'SECRETARIAT', side: 'left' },
                { text: 'FLUTTERSHY', side: 'right' },
                { text: 'WAR ADMIRAL', side: 'left' },
                { text: 'APPLEJACK', side: 'right' },
                { text: 'JUSTIFY', side: 'left' },
                { text: 'TWILIGHT SPARKLE', side: 'right' },
                { text: 'CALIFORNIA CHROME', side: 'left' }
            ]
        }
    ];

    const GIBBERISH_SETS = [
        {
            id: 'gib1',
            gibberish: 'Bland Theft Otto',
            answer: 'Grand Theft Auto',
            category: 'Video Game Chaos',
            hints: ['Think stolen cars and 5-star police chases...', 'Rockstar Games’ billion-dollar sandbox series!'],
            choices: ['Grand Theft Auto', 'Stand Left Motto', 'Brand Chef Grotto', 'Hand Cleft Lotto'],
            quip: 'GRAND THEFT AUTO! Though "Bland Theft Otto" sounds like a polite German guy borrowing your lawnmower.'
        },
        {
            id: 'gib2',
            gibberish: 'The Umpire Bikes Back',
            answer: 'The Empire Strikes Back',
            category: 'Classic Sci-Fi Sequel',
            hints: ['A long time ago, in a galaxy with way too much snow...', 'Episode V — famous for a huge dad reveal!'],
            choices: ['The Empire Strikes Back', 'The Vampire Likes Snack', 'The Entire Hikes Track', 'The Campfire Spikes Rack'],
            quip: 'THE EMPIRE STRIKES BACK! Now picture Darth Vader aggressively ringing a tiny bicycle bell.'
        },
        {
            id: 'gib3',
            gibberish: 'Dork Side of the Spoon',
            answer: 'Dark Side of the Moon',
            category: 'Legendary Rock Album',
            hints: ['A famous rainbow prism is on the cover...', 'Pink Floyd’s 1973 vinyl masterpiece!'],
            choices: ['Dark Side of the Moon', 'Bark Ride to the Dune', 'Park Slide at High Noon', 'Fork Guide to the Tune'],
            quip: 'DARK SIDE OF THE MOON! "Dork Side of the Spoon" is just what happens when you wash a ladle under high faucet pressure.'
        },
        {
            id: 'gib4',
            gibberish: 'Scream Eggs Band Scam',
            answer: 'Green Eggs and Ham',
            category: 'Childhood Classic',
            hints: ['I would not eat it in a box, I would not eat it with a fox...', 'Dr. Seuss’s stubborn breakfast story!'],
            choices: ['Green Eggs and Ham', 'Clean Legs and Jam', 'Lean Kegs and Clam', 'Mean Pegs and Ram'],
            quip: 'GREEN EGGS AND HAM! Sam-I-Am would honestly be banned from most restaurants today.'
        },
        {
            id: 'gib5',
            gibberish: 'Snore of the Wings',
            answer: 'Lord of the Rings',
            category: 'Epic Fantasy Trilogy',
            hints: ['One jewelry item to rule them all...', 'Hobbits walking for nine hours of extended-edition runtime!'],
            choices: ['Lord of the Rings', 'Board of the Kings', 'Sword of the Things', 'Chord of the Strings'],
            quip: 'LORD OF THE RINGS! One does not simply walk into a rhyming puzzle.'
        },
        {
            id: 'gib6',
            gibberish: 'Juras-Slick Bark',
            answer: 'Jurassic Park',
            category: '90s Blockbuster',
            hints: ['Life, uh, finds a way...', 'Worst-insured dinosaur theme park in cinema!'],
            choices: ['Jurassic Park', 'Your Classic Shark', 'Fantastic Dark', 'Drastic Spark'],
            quip: 'JURASSIC PARK! Spared no expense—except apparently on IT security.'
        },
        {
            id: 'gib7',
            gibberish: 'Hairy Otter and the Goblet of Tire',
            answer: 'Harry Potter and the Goblet of Fire',
            category: 'Wizarding World',
            hints: ['Book four in a famous British boarding-school saga...', 'Dumbledore asked CALMLY if he put his name in it!'],
            choices: ['Harry Potter and the Goblet of Fire', 'Scary Daughter and the Wallet of Wire', 'Barry Trotter and the Omelet of Buyer', 'Larry Cotter and the Bonnet of Dire'],
            quip: 'HARRY POTTER AND THE GOBLET OF FIRE! Honestly, "Hairy Otter" sounds like a cozy spin-off.'
        },
        {
            id: 'gib8',
            gibberish: 'Gulp Friction',
            answer: 'Pulp Fiction',
            category: 'Cult 1994 Cinema',
            hints: ['Royale with Cheese, glowing briefcase, iconic dance...', 'Quentin Tarantino’s non-linear crime classic!'],
            choices: ['Pulp Fiction', 'Sculpt Diction', 'Bulb Addiction', 'Yelp Eviction'],
            quip: 'PULP FICTION! And yes, we still have no clue what was glowing inside that briefcase.'
        },
        {
            id: 'gib9',
            gibberish: 'Stranger Blings',
            answer: 'Stranger Things',
            category: 'Bingeable TV Hit',
            hints: ['1980s kids, Eggo waffles, and Demogorgons...', 'Netflix’s Upside Down sci-fi juggernaut!'],
            choices: ['Stranger Things', 'Danger Wings', 'Ranger Kings', 'Manger Strings'],
            quip: 'STRANGER THINGS! Now imagine Vecna covered in iced-out 1980s chains.'
        },
        {
            id: 'gib10',
            gibberish: 'Breaking Plaid',
            answer: 'Breaking Bad',
            category: 'Prestige TV',
            hints: ['A chemistry teacher buys an RV in Albuquerque...', 'Say his name! (Hint: Heisenberg.)'],
            choices: ['Breaking Bad', 'Baking Bread', 'Shaking Dad', 'Faking Glad'],
            quip: 'BREAKING BAD! "Breaking Plaid" is just when your flannel shirt hits maximum hipness.'
        },
        // === 12 NEW GIBBERISH TEASERS ===
        {
            id: 'gib11',
            gibberish: 'Sigh Lens of the Clams',
            answer: 'Silence of the Lambs',
            category: 'Oscar-Winning Thriller',
            hints: ['Hello, Clarice... (actually, he never says that exact quote!)', 'Anthony Hopkins + fava beans + a nice Chianti!'],
            choices: ['Silence of the Lambs', 'Islands of the Yams', 'Science of the Scams', 'Sirens of the Dams'],
            quip: 'SILENCE OF THE LAMBS! "Sigh Lens of the Clams" sounds like an indie seafood photography zine.'
        },
        {
            id: 'gib12',
            gibberish: 'Back to the Moocher',
            answer: 'Back to the Future',
            category: '80s Time-Travel Classic',
            hints: ['Hit 88 miles per hour in a DeLorean...', 'Great Scott! 1.21 gigawatts of pure cinema!'],
            choices: ['Back to the Future', 'Pack to the Butcher', 'Snack to the Suture', 'Track to the Tutor'],
            quip: 'BACK TO THE FUTURE! Where we’re going, we don’t need proper pronunciation.'
        },
        {
            id: 'gib13',
            gibberish: 'The Cod Father',
            answer: 'The Godfather',
            category: 'Mobster Masterpiece',
            hints: ['I’m gonna make him an offer he can’t refuse...', 'Marlon Brando petting a cat in a tuxedo!'],
            choices: ['The Godfather', 'The Odd Bother', 'The Mod Author', 'The Pod Walker'],
            quip: 'THE GODFATHER! Leave the gun, take the fish-and-chips.'
        },
        {
            id: 'gib14',
            gibberish: 'Toast Mustard',
            answer: 'Ghostbusters',
            category: '80s Comedy Classic',
            hints: ['Who ya gonna call when something strange is in the neighborhood?', 'Proton packs, Slimer, and a giant marshmallow man!'],
            choices: ['Ghostbusters', 'Coast Dusters', 'Most Clusters', 'Roast Thrusters'],
            quip: 'GHOSTBUSTERS! Whatever you do, don’t cross the condiments!'
        },
        {
            id: 'gib15',
            gibberish: 'Bohemian Nap-Sody',
            answer: 'Bohemian Rhapsody',
            category: 'Rock Opera Anthem',
            hints: ['Is this the real life? Is this just fantasy?', 'Queen’s 6-minute headbanging masterpiece!'],
            choices: ['Bohemian Rhapsody', 'Museum Tragedy', 'Premium Comedy', 'Medium Custody'],
            quip: 'BOHEMIAN RHAPSODY! Galileo, Galileo—time for a power nap!'
        },
        {
            id: 'gib16',
            gibberish: 'Smells Like Bean Spirit',
            answer: 'Smells Like Teen Spirit',
            category: '90s Grunge Anthem',
            hints: ['Load up on guitars, bring your flannel shirt...', 'Nirvana’s era-defining 1991 mega-hit!'],
            choices: ['Smells Like Teen Spirit', 'Sells Like Clean Claret', 'Tells Like Green Ferret', 'Bells Like Mean Merit'],
            quip: 'SMELLS LIKE TEEN SPIRIT! "Smells Like Bean Spirit" is just every third-wave coffee shop in Seattle.'
        },
        {
            id: 'gib17',
            gibberish: 'Super Mario Blubbers',
            answer: 'Super Mario Brothers',
            category: 'Nintendo Royalty',
            hints: ['Two mustachioed plumbers smashing brick blocks...', 'Your princess is in another castle!'],
            choices: ['Super Mario Brothers', 'Scooper Patio Mothers', 'Trooper Stereo Others', 'Blooper Cardio Covers'],
            quip: 'SUPER MARIO BROTHERS! Mama mia, grab a tissue and a fire flower!'
        },
        {
            id: 'gib18',
            gibberish: 'The Lying King',
            answer: 'The Lion King',
            category: 'Animated Disney Titan',
            hints: ['Hakuna Matata! What a wonderful phrase...', 'Simba, Mufasa, and a dramatic baboon lifting a cub!'],
            choices: ['The Lion King', 'The Flying Ring', 'The Crying Thing', 'The Frying Wing'],
            quip: 'THE LION KING! Honestly, Scar WAS pretty much "The Lying King."'
        },
        {
            id: 'gib19',
            gibberish: 'Bite Club',
            answer: 'Fight Club',
            category: 'Cult 1999 Thriller',
            hints: ['Rule #1: You do not talk about it!', 'Brad Pitt, Edward Norton, and a bar of pink soap!'],
            choices: ['Fight Club', 'Kite Sub', 'Light Tub', 'Night Grub'],
            quip: 'FIGHT CLUB! Rule #1 of Bite Club: always share the appetizers.'
        },
        {
            id: 'gib20',
            gibberish: 'A Clockwork Porridge',
            answer: 'A Clockwork Orange',
            category: 'Kubrick Sci-Fi Classic',
            hints: ['Bowler hats, Beethoven’s Ninth, and milk bars...', 'Stanley Kubrick’s wild 1971 dystopian cult film!'],
            choices: ['A Clockwork Orange', 'A Rock-Work Storage', 'A Dock-Clerk Forage', 'A Shock-Smirk Coverage'],
            quip: 'A CLOCKWORK ORANGE! Ultra-breakfast has never been so surreal.'
        },
        {
            id: 'gib21',
            gibberish: 'Singing in the Drain',
            answer: 'Singin’ in the Rain',
            category: 'Golden Age Musical',
            hints: ['Gene Kelly tap-dancing around a lamppost with an umbrella...', '1952’s most joyful Hollywood musical!'],
            choices: ['Singin’ in the Rain', 'Swinging on the Train', 'Ringing in the Brain', 'Bringing in the Grain'],
            quip: 'SINGIN’ IN THE RAIN! Just watch out for Pennywise down there in the drain.'
        },
        {
            id: 'gib22',
            gibberish: 'Mortal Wombat',
            answer: 'Mortal Kombat',
            category: '90s Arcade Fighter',
            hints: ['GET OVER HERE!! FINISH HIM!!', 'Scorpion, Sub-Zero, and iconic arcade fatalities!'],
            choices: ['Mortal Kombat', 'Portal Bobcat', 'Chortle Acrobat', 'Snorkel Doormat'],
            quip: 'MORTAL KOMBAT! Now picture a tiny Australian marsupial yelling "FINISH HIM!"'
        }
    ];

    const SQUAT_ATTACK_SETS = [
        {
            id: 'sa_movies',
            rule: 'Match the MOVIE to its BRUTALLY HONEST 3-WORD SUMMARY!',
            pairs: [
                { prompt: 'TITANIC', match: 'Boat Hits Ice' },
                { prompt: 'JAWS', match: 'Big Angry Fish' },
                { prompt: 'HOME ALONE', match: 'Child Commits Felonies' },
                { prompt: 'THE MATRIX', match: 'Spoon Isn’t Real' },
                { prompt: 'JURASSIC PARK', match: 'Bad Theme Park' },
                { prompt: 'FINDING NEMO', match: 'Dad Crosses Ocean' }
            ],
            decoys: ['Guy Loses Keys', 'Cats Sing Loudly', 'Car Needs Gas', 'Soup Gets Cold', 'Dog Does Taxes', 'Wizard Drops Phone', 'Alien Eats Toast', 'Robot Finds Love', 'Ghost Pays Rent', 'Chef Burns Pasta', 'Bear Steals Kayak', 'Spy Forgets Code']
        },
        {
            id: 'sa_celebs',
            rule: 'Match the CELEBRITY to the LITERAL THING IN THEIR NAME!',
            pairs: [
                { prompt: 'KEVIN BACON', match: 'Crispy Breakfast Strip' },
                { prompt: 'TAYLOR SWIFT', match: 'Fast Little Bird' },
                { prompt: 'TOM CRUISE', match: 'All-You-Can-Eat Boat' },
                { prompt: 'JACK BLACK', match: 'Card Game 21' },
                { prompt: 'HARRISON FORD', match: 'Cross A River' },
                { prompt: 'WILL SMITH', match: 'Hammers Hot Iron' }
            ],
            decoys: ['Soggy Waffle Iron', 'Tiny Accordion', 'Velvet Traffic Cone', 'Lost Luggage Tag', 'Angry Squirrel', 'Extra Spicy Pickle', 'Bouncing Bowling Ball', 'Broken Fax Machine', 'Rusty Lawn Chair', 'Disco Pineapple', 'Frozen Burrito', 'Crunchy Crouton']
        },
        {
            id: 'sa_villains',
            rule: 'Match the ICONIC VILLAIN to their EMBARRASSING FATAL FLAW!',
            pairs: [
                { prompt: 'DARTH VADER', match: 'Zero Guardrails Anywhere' },
                { prompt: 'BOWSER', match: 'Axe Right On Bridge' },
                { prompt: 'WILE E. COYOTE', match: 'Still Buys Acme' },
                { prompt: 'DRACULA', match: 'Ruined By Garlic Bread' },
                { prompt: 'VOLDEMORT', match: 'Loses To High Schooler' },
                { prompt: 'THANOS', match: 'Skips Basic Economics' }
            ],
            decoys: ['Forgets Wi-Fi Password', 'Allergic To Jazz', 'Drops His Monocle', 'Scared Of Pigeons', 'Bad Parallel Parker', 'Never Uses Coasters', 'Replies All To Emails', 'Chews With Mouth Open', 'Hates Daylight Savings', 'Loses Car Keys', 'Overcooks Risotto', 'Types With Two Fingers']
        },
        {
            id: 'sa_inventions',
            rule: 'Match the MODERN TECH to the OLD HASSLE IT KILLED!',
            pairs: [
                { prompt: 'GPS NAVIGATION', match: 'Folding Giant Maps' },
                { prompt: 'STREAMING', match: 'Rewinding VHS Tapes' },
                { prompt: 'EMAIL', match: 'Licking Paper Envelopes' },
                { prompt: 'MICROWAVE', match: 'Waiting 40 Minutes' },
                { prompt: 'SMARTPHONE', match: 'Carrying Five Gadgets' },
                { prompt: 'NOISE-CANCELING', match: 'Hearing Airplane Babies' }
            ],
            decoys: ['Churning Butter Daily', 'Polishing Monocles', 'Feeding Carrier Pigeons', 'Faxing Your Memes', 'Chiseling Stone Notes', 'Winding Pocket Watches', 'Dialing Rotary Phones', 'Ironing Newspaper Ink', 'Tuning Rabbit Ears', 'Buying Blank Floppies', 'Blowing Game Cartridges', 'Renting Encyclopedia Sets']
        },
        {
            id: 'sa_bands',
            rule: 'Match the LEGENDARY BAND to its LITERAL DICTIONARY VIBES!',
            pairs: [
                { prompt: 'QUEEN', match: 'Chess Board’s MVP' },
                { prompt: 'THE DOORS', match: 'Room Entry Panels' },
                { prompt: 'NIRVANA', match: 'Ultimate Zen Bliss' },
                { prompt: 'PEARL JAM', match: 'Oyster Fruit Spread' },
                { prompt: 'RADIOHEAD', match: 'AM/FM Cranium' },
                { prompt: 'GREEN DAY', match: 'Eco-Friendly Tuesday' }
            ],
            decoys: ['Soggy Biscuit Club', 'Angry Stapler Trio', 'Velvet Toaster Oven', 'Neon Traffic Cone', 'Spicy Noodle Syndicate', 'Haunted Microwave', 'Cosmic Bowling Shoe', 'Turbo Lawn Flamingo', 'Plastic Kazoo Choir', 'Midnight Cheese Wheel', 'Crunchy Waffle Squad', 'Laser Pigeon Army']
        },
        {
            id: 'sa_history',
            rule: 'Match the HISTORICAL ICON to their MODERN SIDE-HUSTLE!',
            pairs: [
                { prompt: 'SHAKESPEARE', match: 'Dramatic Subtweet Author' },
                { prompt: 'EINSTEIN', match: 'Time-Zone Tech Support' },
                { prompt: 'CLEOPATRA', match: 'Eyeliner Beauty Vlogger' },
                { prompt: 'MOZART', match: 'Prodigy Lo-Fi Beatmaker' },
                { prompt: 'DA VINCI', match: 'Overworked Concept Artist' },
                { prompt: 'NAPOLEON', match: 'Aggressive HOA President' }
            ],
            decoys: ['Crypto Meme Coin Bro', 'Sourdough Bread Critic', 'Parking Ticket Reviewer', 'Mattress Firm Influencer', 'CrossFit Chalk Dealer', 'Unlicensed Drone Pilot', 'Escape Room Designer', 'Vibe Check Consultant', 'Retro VHS Appraiser', 'Kombucha Sommelier', 'DIY Tiny-House Builder', 'Professional Line Waiter']
        },
        // === 6 NEW SQUAT ATTACK SETS ===
        {
            id: 'sa_fairytales',
            rule: 'Match the FAIRY TALE to its QUESTIONABLE LIFE DECISION!',
            pairs: [
                { prompt: 'CINDERELLA', match: 'Lost Shoe At Midnight' },
                { prompt: 'SNOW WHITE', match: 'Ate Sketchy Apple' },
                { prompt: 'SLEEPING BEAUTY', match: 'Napped For 100 Years' },
                { prompt: 'HANSEL & GRETEL', match: 'Ate Stranger’s House' },
                { prompt: 'RAPUNZEL', match: 'Zero Haircut Budget' },
                { prompt: 'GOLDILOCKS', match: 'Breaking And Entering' }
            ],
            decoys: ['Forgot Rent Check', 'Adopted Twelve Geese', 'Broke Magic Toaster', 'Drove Without Headlights', 'Stole Wizard’s Wi-Fi', 'Lost Royal Receipt', 'Overcooked Magic Beans', 'Ignored Troll Tollbooth', 'Bounced Dragon Check', 'Parked In Fire Lane', 'Signed Sketchy Lease', 'Dropped Crystal Ball']
        },
        {
            id: 'sa_videogames',
            rule: 'Match the CLASSIC VIDEO GAME to its 3-WORD DAY JOB!',
            pairs: [
                { prompt: 'PAC-MAN', match: 'Eating Haunted Dots' },
                { prompt: 'TETRIS', match: 'Stacking Falling Bricks' },
                { prompt: 'SUPER MARIO', match: 'Rescuing Kidnapped Royalty' },
                { prompt: 'SONIC', match: 'Hoarding Gold Rings' },
                { prompt: 'MINECRAFT', match: 'Punching Infinite Trees' },
                { prompt: 'DOOM', match: 'Fighting Mars Demons' }
            ],
            decoys: ['Filing Tax Returns', 'Mowing Digital Lawns', 'Sorting Spicy Tacos', 'Folding Origami Boats', 'Walking Laser Dogs', 'Brewing Space Lattes', 'Juggling Rubber Ducks', 'Baking Pixel Pies', 'Tuning Arcade Pipes', 'Polishing Neon Boots', 'Delivering Cold Pizza', 'Herding Tiny Robots']
        },
        {
            id: 'sa_snacks',
            rule: 'Match the ICONIC SNACK to its WORST SIDE EFFECT!',
            pairs: [
                { prompt: 'CHEETOS', match: 'Permanent Orange Fingers' },
                { prompt: 'POPCORN', match: 'Hulls In Molars' },
                { prompt: 'JAWBREAKER', match: 'Dentist Retirement Fund' },
                { prompt: 'WARHEADS', match: 'Instant Face Implosion' },
                { prompt: 'DORITOS', match: 'Loudest Crunch Alive' },
                { prompt: 'COTTON CANDY', match: 'Sticky Vapor Cloud' }
            ],
            decoys: ['Sudden Yodeling Urge', 'Magnetic Shoelaces', 'Mild Levitation', 'Uncontrollable Polka', 'Temporary X-Ray Vision', 'Extreme Origami Skill', 'Glowing Earlobes', 'Acoustic Feedback', 'Phantom Accordion Music', 'Spontaneous Jazz Hands', 'Reversed Gravity', 'Aggressive Tip-Toeing']
        },
        {
            id: 'sa_planets',
            rule: 'Match the PLANET to its BRUTAL 1-STAR TRAVEL REVIEW!',
            pairs: [
                { prompt: 'MERCURY', match: 'Crispy Sunburn Bake' },
                { prompt: 'VENUS', match: 'Acid Cloud Sauna' },
                { prompt: 'MARS', match: 'Rusty Dust Bowl' },
                { prompt: 'JUPITER', match: 'Eternal Mega Storm' },
                { prompt: 'SATURN', match: 'Fancy Ice Rings' },
                { prompt: 'NEPTUNE', match: 'Supersonic Freeze Wind' }
            ],
            decoys: ['Bad Continental Breakfast', 'Spotty Poolside Wi-Fi', 'Tiny Hotel Towels', 'Slow Elevator Music', 'No Free Parking', 'Overpriced Mini-Bar', 'Squeaky Lobby Doors', 'Lukewarm Jacuzzi', 'Lost My Suitcase', 'Zero Coffee Shops', 'Rude Valet Service', 'Weird Carpet Pattern']
        },
        {
            id: 'sa_sitcoms',
            rule: 'Match the LEGENDARY TV SHOW to its CORE VIBE!',
            pairs: [
                { prompt: 'FRIENDS', match: 'Huge Cheap Apartment' },
                { prompt: 'THE OFFICE', match: 'Endless Paper Pranks' },
                { prompt: 'SEINFELD', match: 'Booth About Nothing' },
                { prompt: 'THE SIMPSONS', match: 'Infinite Yellow Chaos' },
                { prompt: 'PARKS & REC', match: 'Waffles And Bureaucracy' },
                { prompt: 'BROOKLYN 99', match: 'Annual Halloween Heists' }
            ],
            decoys: ['Haunted Submarine Crew', 'Medieval Cheese Guild', 'Competitive Dog Grooming', 'Secret Moon Bakery', 'Pirate Accounting Firm', 'Disco Time Police', 'Cursed Bowling League', 'Suburban Ninja HOA', 'Victorian Bike Messengers', 'Alien DMV Clerks', 'Ghostly Weather Anchors', 'Vampire Real Estate']
        },
        {
            id: 'sa_animals',
            rule: 'Match the WILD ANIMAL to its UNFAIR SUPERPOWER!',
            pairs: [
                { prompt: 'CHAMELEON', match: 'Awkward Stealth Mode' },
                { prompt: 'CHEETAH', match: 'Zero-To-60 Sprints' },
                { prompt: 'ELECTRIC EEL', match: 'Built-In Taser Tail' },
                { prompt: 'HONEY BADGER', match: 'Zero Fear Ever' },
                { prompt: 'MANTIS SHRIMP', match: 'Punch Boils Water' },
                { prompt: 'TARDIGRADE', match: 'Survives Outer Space' }
            ],
            decoys: ['Flawless Tax Filing', 'Operatic Soprano Voice', 'Parallel Parking Pro', 'Instant Origami Folding', 'Makes Great Sourdough', 'Speaks Fluent Latin', 'Wins Every Staring Contest', 'Builds Tiny Cabins', 'Masters Quantum Chess', 'Juggles Five Bowling Pins', 'Solves Rubik’s Cubes', 'Paints Watercolors']
        }
    ];

    // === SUPERCHARGED TOPIC-AWARE COMEDY FRAMING ENGINE (FOR LIVE API MIX) ===
    const SNARK_CATEGORY_MAP = {
        film_and_tv: [
            'Popcorn Philosophy', 'Hollywood’s Tax Write-Offs', 'Stuff You Pretend You Watched',
            'Couch Potato Credentials', 'Spoiler Alert Roulette', 'Silver Screen Shenanigans'
        ],
        music: [
            'Songs Stuck In Your Head At 3 AM', 'Earworms & Guitar Solos', 'Spotify Wrapped Confessions',
            'Karaoke Night Regrets', 'Vinyl Snob Showdown', 'Aggressive Shower Singing'
        ],
        science: [
            'Lab Coats & Mild Chaos', 'Things Your 8th-Grade Teacher Skipped', 'Science That Sounds Fake',
            'Bill Nye’s Fever Dream', 'Peer-Reviewed Panic', 'Explosions Pending Approval'
        ],
        history: [
            'Old Dead Guys Doing Weird Stuff', 'Stuff Before Wi-Fi Existed', 'History’s Messiest Group Chat',
            'Powdered Wigs & Bad Decisions', 'Time-Traveler Pop Quiz', 'Ancient Drama Department'
        ],
        wiki_history: [
            'On This Day In Weird History', 'Calendar Roulette: No DeLorean Needed',
            'Time-Machine Fact Check', 'Today’s Historical Plot Twist', 'Blame The Calendar!'
        ],
        geography: [
            'Places You Definitely Can’t Point To', 'Atlas Anxiety', 'Borders, Dirt & Water',
            'Failed Your Passport Check', 'Globe-Trotter Guesswork', 'Where On Earth Is That?!'
        ],
        sport_and_leisure: [
            'Sweaty People Chasing Spheres', 'Sports Rules Nobody Reads', 'Cardio From The Couch',
            'Foam Finger Philosophy', 'Penalty Box Pop Quiz', 'Zero-Effort Athletics'
        ],
        arts_and_literature: [
            'Books You SparkNoted In High School', 'Fancy Museum Staring', 'Highbrow Pretending',
            'Snobby Wine-And-Cheese Trivia', 'English Major Revenge', 'Canvas & Chaos'
        ],
        food_and_drink: [
            'Delicious Bad Decisions', 'Chef’s Kiss Or Kitchen Fire', 'Snacks With Backstories',
            'Midnight Fridge Mysteries', 'Michelin-Starred Nonsense', 'Calories Don’t Count Here'
        ],
        video_games: [
            'Button-Mashing Scholarship', 'Controller-Throwing Lore', 'Save-File Archaeology',
            'Boss-Fight Brain Check', '8-Bit Nostalgia Trap'
        ],
        mythology: [
            'Ancient Soap Operas', 'Zeus’s Legal Liabilities', 'Monsters, Gods & Bad Vibes',
            'Olympian Group Therapy', 'Mythical Messiness'
        ],
        animals: [
            'Evolution Clicked Randomize', 'Critters Smarter Than Us', 'Wild Kingdom Chaos',
            'Nature Documentary Panic', 'Weird Beasts & Where To Dodge Them'
        ],
        tech_and_gadgets: [
            'Have You Tried Turning It Off?', 'Silicon Valley Fever Dreams', 'Nerds Who Built Your Phone',
            'Wi-Fi Password Energy', 'Gadgets & Glitches'
        ],
        general_knowledge: [
            'Random Junk Occupying Your Brain', 'Bar-Trivia Survival Kit', 'Stuff You Should Probably Know',
            'Useless Facts Paying Rent', 'Wait, Why Do I Know This?!', 'Late-Night Wikipedia Spiral'
        ]
    };

    const TOPIC_SETUPS = {
        film_and_tv: [
            'Hope all those hours "just watching one more episode" finally pay off!',
            'Time to justify your seven overlapping streaming subscriptions.',
            'Lights, camera, mild embarrassment!'
        ],
        music: [
            'Cue the air guitar—let’s see if you know more than the chorus.',
            'No humming to Shazam! I can see your phone!',
            'Your algorithm thinks you have taste. Prove it.'
        ],
        science: [
            'Put on your imaginary safety goggles—this one’s got nerd energy.',
            'Somewhere, a tired high-school lab teacher is watching closely.',
            'Warning: guessing wildly is NOT the scientific method!'
        ],
        history: [
            'Dust off the time machine—let’s check your pre-TikTok memory!',
            'Those who ignore history are doomed to lose fake game-show cash.',
            'Back before indoor plumbing, people were STILL causing drama.'
        ],
        wiki_history: [
            'Fresh off Wikipedia’s daily time-capsule! Dial in the right year!',
            'Pulling straight from today’s historical receipts—don’t whiff the decade!',
            'Check your mental timeline! Today in history got weirdly iconic!'
        ],
        geography: [
            'Spin the mental globe and pray you don’t land in the ocean!',
            'No peeking at Google Maps—your GPS has abandoned you.',
            'Time to see if you know where literally anything is on Earth.'
        ],
        sport_and_leisure: [
            'Stretch those thumbs! This is the closest we’re getting to cardio.',
            'Ref’s watching! Try not to fumble an easy play.',
            'Big-league stakes, living-room athleticism!'
        ],
        arts_and_literature: [
            'Adjust your monocle and pretend you read the whole book!',
            'Fancy-pants culture check! Pinkies up while you buzz in.',
            'Let’s see if your brain remembers anything past chapter one.'
        ],
        food_and_drink: [
            'Warning: playing trivia hungry leads to reckless culinary guesses.',
            'Bon appétit—try not to burn this question like your last toast.',
            'Gordon Ramsay is silently judging your answer speed right now.'
        ],
        video_games: [
            'Blow into the cartridge and lock in your nerd credentials!',
            'Years of staying up till 3 AM grinding XP come down to THIS!',
            'No cheat codes allowed on stage—just raw button-mashing intellect!'
        ],
        mythology: [
            'Quick check on ancient gods making deeply questionable choices!',
            'If you get this wrong, Zeus might turn you into a decorative shrub.',
            'Mythology: basically reality TV with lightning bolts.'
        ],
        animals: [
            'Nature is weirder than sci-fi—let’s test your wildlife IQ!',
            'David Attenborough is narrating your panic in a soothing whisper.',
            'Careful—some of these critters are way sharper than my studio interns.'
        ],
        tech_and_gadgets: [
            'Tech check! Don’t make me call IT support for your brain.',
            'Powered by questionable Wi-Fi and sheer overconfidence!',
            'Let’s see if your internal firmware is up to date.'
        ],
        general_knowledge: [
            'Fresh off the live trivia wire—try not to embarrass yourself!',
            'Time to prove those 2 AM Wikipedia rabbit holes actually paid off.',
            'Warning: high confidence does NOT guarantee accuracy on this one.'
        ]
    };

    const DIFFICULTY_SPICE = {
        hard: [
            '🔥 BOSS-LEVEL NERD BAIT! ',
            '⚠️ DANGER: PhD-GRADE TRIVIA AHEAD! ',
            '🧠 GALAXY-BRAIN CHECK! '
        ],
        easy: [
            'Don’t overthink this softball—',
            'Easy money alert (allegedly)—',
            'If you whiff this warm-up, I’m telling everyone—'
        ]
    };

    const TOPIC_RIGHT_QUIPS = {
        film_and_tv: [
            'AND THE OSCAR GOES TO YOU! "{ans}" is money in the box office!',
            'BOOM! "{ans}"! All that binge-watching is officially tax-deductible now!'
        ],
        music: [
            'PLATINUM RECORD ANSWER! "{ans}" hits every single note!',
            'ENCORE! "{ans}" is right—drop the mic and collect the cash!'
        ],
        science: [
            'EUREKA! "{ans}"! Somebody send this contestant a shiny Nobel toaster!',
            'PEER-REVIEWED PERFECTION! "{ans}" checks out in the lab!'
        ],
        history: [
            'CERTIFIED TIME TRAVELER! "{ans}" is straight out of the archives!',
            'HISTORY BUFF ALERT! "{ans}"—you actually stayed awake during lectures!'
        ],
        geography: [
            'BULLSEYE ON THE GLOBE! "{ans}"—who even needs GPS?!',
            'PASSPORT STAMPED! "{ans}" puts you squarely in the cash zone!'
        ],
        video_games: [
            'ACHIEVEMENT UNLOCKED! "{ans}"—straight up S-rank gaming lore!',
            'CRITICAL HIT! "{ans}"! Your console is shedding a proud pixel tear!'
        ],
        food_and_drink: [
            'CHEF’S KISS! "{ans}"—served hot with a hefty side of cash!',
            'MICHELIN-STAR GUESS! "{ans}" is pure trivia gourmet!'
        ],
        default: [
            'BOOM! "{ans}"! Look at the ridiculously large brain on you!',
            'NAILED IT! "{ans}"—even I’m mildly impressed, and my standards are petty!',
            'DING-DING-DING! "{ans}"! Dangerous with a buzzer AND weirdly well-read!',
            'SPOT ON! "{ans}"! I’d give you a standing ovation, but I don’t have legs.'
        ]
    };

    const TOPIC_WRONG_QUIPS = {
        film_and_tv: [
            'CUT! PRINT! BURN THE FOOTAGE! The answer was "{ans}"!',
            'ROTTEN TOMATOES GIVES THAT GUESS 0%! It was "{ans}"!'
        ],
        music: [
            'OFF-KEY DISASTER! It was "{ans}"—please step away from the karaoke mic!',
            'RECORD SCRATCH! Wrong! The chart-topper was "{ans}"!'
        ],
        science: [
            'LAB EXPLOSION! Your hypothesis crashed—the real answer was "{ans}"!',
            'FAILED PEER REVIEW! It was "{ans}"—hand back the safety goggles!'
        ],
        history: [
            'HISTORICAL CATASTROPHE! It was "{ans}"—try reading a plaque sometime!',
            'TIME-PARADOX WHIFF! The archives clearly say "{ans}"!'
        ],
        geography: [
            'LOST AT SEA! You were miles off—it was "{ans}"!',
            'RECALCULATING... WRONG! That would be "{ans}"!'
        ],
        video_games: [
            'YOU DIED! Respawn and remember next time it’s "{ans}"!',
            'GAME OVER! Insert another coin—the answer was "{ans}"!'
        ],
        food_and_drink: [
            'IT’S RAW!! Kitchen nightmare—the answer was "{ans}"!',
            'BURNT TO A CRISP! Next time order "{ans}"!'
        ],
        default: [
            'OOF! Catastrophic miss! The real answer was "{ans}"!',
            'BUZZER OF SHAME! My toaster knew it was "{ans}"!',
            'NOPE! We’ll blur your face in the rerun—it was "{ans}"!',
            'YIKES! Bold strategy skipping "{ans}" like that!'
        ]
    };

    const TIMEOUT_QUIPS = [
        'HELLO?! Anybody home?! Time’s up—and yes, I’m charging rent for that silence!',
        'Frozen like a deer in neon headlights! Clock hit zero!',
        'You had one job: press a button! Any button! Time’s up!',
        'Earth to contestant! The timer just filed a missing-person report!'
    ];

    const MONTH_NAMES = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    // Filter out grim/tragic/distressing Wikipedia daily events so the game stays upbeat comedy
    const WIKI_GRIM_RE = /\b(kill|kills|killed|killing|dead|death|died|dies|crash|crashes|crashed|bomb|bombing|explosion|murder|massacre|assassin|hijack|fire|earthquake|typhoon|hurricane|tsunami|terror|shot|shooting|genocide|executed|execution|disaster|sinks|sank|casualt|wounded|slaughter|abuse|suicide|rape|famine|plague|attack|missile|warhead|invasion|overthrow|slave|slavery|holocaust|nazi|occupation|confederate|nuclear weapon|battle of|war crime|hostage|starv|collapse)\b/i;

    // Prioritize fun, quirky, cultural, scientific, and iconic history events!
    const WIKI_FUN_RE = /\b(launch|space|telescope|perform|premiere|discover|invent|patent|publish|film|movie|album|opera|symphony|novel|olympic|broadcast|radio|television|computer|internet|award|nobel|bridge|museum|opened|founded|record|eggnog|truce|expedition|balloon|flight|voyage|comic|chess|game|song|book|art|science|planet|moon|mars|saturn|music|theater|theatre|zoo|park|circus|world’s first|first)\b/i;

    function pick(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function decodeHtml(str) {
        const el = document.createElement('textarea');
        el.innerHTML = String(str || '');
        return el.value.trim();
    }

    async function fetchJson(url, ms = 5500) {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), ms);
        try {
            const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.json();
        } finally {
            clearTimeout(t);
        }
    }

    function inferRefinedCategory(baseCat, promptText, rawCat = '') {
        const hay = `${rawCat} ${promptText}`.toLowerCase();
        if (/\b(video game|nintendo|playstation|xbox|arcade|pokemon|pokémon|minecraft|mario|zelda|tetris)\b/.test(hay)) return 'video_games';
        if (/\b(myth|zeus|odin|thor|greek god|roman god|norse|olympus|hercules|medusa|poseidon)\b/.test(hay)) return 'mythology';
        if (/\b(animal|mammal|bird|shark|whale|octopus|reptile|species|dinosaur|insect|dog|cat|penguin)\b/.test(hay)) return 'animals';
        if (/\b(computer|internet|software|iphone|tech|robot|wifi|wi-fi|bluetooth|cpu|silicon|gadget)\b/.test(hay)) return 'tech_and_gadgets';
        return baseCat;
    }

    function buildSnarkyLiveEntry({ id, prompt, correct, wrongs, catKey, rawCat = '', difficulty = 'medium', sourceLabel }) {
        const refinedCat = inferRefinedCategory(catKey, prompt, rawCat);
        const catPool = SNARK_CATEGORY_MAP[refinedCat] || SNARK_CATEGORY_MAP.general_knowledge;
        const setupPool = TOPIC_SETUPS[refinedCat] || TOPIC_SETUPS.general_knowledge;

        const baseSetup = pick(setupPool);
        let setup = baseSetup;
        if (difficulty === 'hard' && Math.random() < 0.65) {
            setup = `${pick(DIFFICULTY_SPICE.hard)}${baseSetup}`;
        } else if (difficulty === 'easy' && Math.random() < 0.45) {
            setup = `${pick(DIFFICULTY_SPICE.easy)}${baseSetup.charAt(0).toLowerCase()}${baseSetup.slice(1)}`;
        }

        const rightPool = TOPIC_RIGHT_QUIPS[refinedCat] || TOPIC_RIGHT_QUIPS.default;
        const wrongPool = TOPIC_WRONG_QUIPS[refinedCat] || TOPIC_WRONG_QUIPS.default;
        const choices = shuffle([correct, wrongs[0], wrongs[1], wrongs[2]]);

        return {
            id,
            category: pick(catPool),
            setup,
            prompt,
            choices,
            answer: choices.indexOf(correct),
            isLive: true,
            sourceLabel,
            rightQuip: pick(rightPool).replace('{ans}', correct),
            wrongQuip: pick(wrongPool).replace('{ans}', correct)
        };
    }

    function generateDecoyYears(realYear) {
        const maxYear = new Date().getFullYear() - 1;
        let stepMin = 5, stepMax = 11;
        if (realYear < 1750) { stepMin = 24; stepMax = 48; }
        else if (realYear < 1900) { stepMin = 14; stepMax = 28; }
        else if (realYear < 1975) { stepMin = 8; stepMax = 17; }

        const step = stepMin + Math.floor(Math.random() * (stepMax - stepMin + 1));
        // Randomize where realYear sits among the 4 choices (0=oldest .. 3=newest) so players can't meta-game the middle!
        const maxSlotsAbove = Math.floor((maxYear - realYear) / step);
        const rankChoices = [0, 1, 2, 3].filter(r => (3 - r) <= maxSlotsAbove);
        const rank = rankChoices.length ? pick(rankChoices) : 3;

        const years = new Set([realYear]);
        for (let i = 0; i < 4; i++) {
            if (i === rank) continue;
            const jitter = Math.floor(Math.random() * 3) - 1;
            let candidate = realYear + (i - rank) * step + jitter;
            candidate = Math.max(1500, Math.min(maxYear, candidate));
            while (years.has(candidate)) {
                candidate = candidate > realYear ? candidate - 1 : candidate + 1;
            }
            years.add(candidate);
        }
        return [...years].map(String);
    }

    function parseWikiOnThisDay(data, monthIdx, day) {
        const rawList = [...(data?.selected || []), ...(data?.events || [])];
        if (!rawList.length) return [];

        const maxYear = new Date().getFullYear() - 1;
        const monthName = MONTH_NAMES[monthIdx] || 'Today';
        const seenTexts = new Set();

        const candidates = [];
        for (const ev of rawList) {
            const year = Number(ev?.year);
            const text = String(ev?.text || '').replace(/\s+/g, ' ').trim();
            if (!text || seenTexts.has(text)) continue;
            seenTexts.add(text);
            if (!Number.isInteger(year) || year < 1600 || year > maxYear) continue;
            if (text.length < 34 || text.length > 132) continue;
            // Skip grim disasters and events that leak a 4-digit year inside their own description
            if (WIKI_GRIM_RE.test(text)) continue;
            if (/\b(1\d{3}|20\d{2})\b/.test(text)) continue;

            const isFun = WIKI_FUN_RE.test(text);
            candidates.push({ year, text, score: (isFun ? 2 : 0) + (year >= 1850 ? 1 : 0) + Math.random() });
        }

        candidates.sort((a, b) => b.score - a.score);

        return candidates.slice(0, 4).map((ev) => {
            const cleanText = ev.text.endsWith('.') ? ev.text.slice(0, -1) : ev.text;
            const yearChoices = shuffle(generateDecoyYears(ev.year));
            const realStr = String(ev.year);
            const eraComment = ev.year < 1850
                ? 'Back before lightbulbs, Wi-Fi, or decent dental plans!'
                : ev.year < 1950
                    ? 'Peak vintage era—not a single smartphone in sight!'
                    : ev.year < 2000
                        ? 'Pure retro timeline energy!'
                        : 'Feels like five minutes ago, right?!';

            return {
                id: `live_wiki_${monthIdx + 1}_${day}_${ev.year}_${cleanText.slice(0, 12)}`,
                category: pick(SNARK_CATEGORY_MAP.wiki_history),
                setup: pick(TOPIC_SETUPS.wiki_history),
                prompt: `ON THIS DAY (${monthName} ${day}): "${cleanText}." — In what year did humanity pull this off?`,
                choices: yearChoices,
                answer: yearChoices.indexOf(realStr),
                isLive: true,
                sourceLabel: 'WIKI ON THIS DAY',
                rightQuip: `NAILED THE TIMELINE! ${realStr}! ${eraComment}`,
                wrongQuip: `TIME-MACHINE CRASH! That went down in ${realStr}—${eraComment}`
            };
        });
    }

    // Pull live questions from 3 keyless feeds: The Trivia API v2 + OpenTDB + Wikipedia "On This Day"!
    async function fetchLiveRemixedQuestions(limit = 4, sponsor = null) {
        const now = new Date();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');

        const [rTrivia, rOtdb, rWiki] = await Promise.allSettled([
            fetchJson('https://the-trivia-api.com/v2/questions?limit=14&categories=film_and_tv,music,science,history,geography,sport_and_leisure,arts_and_literature,food_and_drink,general_knowledge', 5500),
            fetchJson('https://opentdb.com/api.php?amount=12&type=multiple', 5500),
            fetchJson(`https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/${mm}/${dd}`, 5500)
        ]);

        const triviaPool = [];
        const otdbPool = [];
        const wikiPool = [];

        if (rTrivia.status === 'fulfilled' && Array.isArray(rTrivia.value)) {
            for (const q of rTrivia.value) {
                const prompt = (q.question?.text || '').trim();
                const correct = (q.correctAnswer || '').trim();
                const wrongs = (q.incorrectAnswers || []).map(x => x.trim()).filter(Boolean);
                if (!prompt || !correct || wrongs.length < 3 || prompt.length > 165) continue;
                triviaPool.push(buildSnarkyLiveEntry({
                    id: `live_ta_${q.id || Math.random().toString(36).slice(2)}`,
                    prompt,
                    correct,
                    wrongs,
                    catKey: q.category || 'general_knowledge',
                    rawCat: (q.tags || []).join(' '),
                    difficulty: q.difficulty || 'medium',
                    sourceLabel: 'TRIVIA WIRE'
                }));
            }
        }

        if (rOtdb.status === 'fulfilled' && Array.isArray(rOtdb.value?.results)) {
            for (const q of rOtdb.value.results) {
                const prompt = decodeHtml(q.question);
                const correct = decodeHtml(q.correct_answer);
                const wrongs = (q.incorrect_answers || []).map(decodeHtml).filter(Boolean);
                if (!prompt || !correct || wrongs.length < 3 || prompt.length > 165) continue;
                const rawCat = decodeHtml(q.category || '').toLowerCase();
                let catKey = 'general_knowledge';
                if (rawCat.includes('video game')) catKey = 'video_games';
                else if (rawCat.includes('film') || rawCat.includes('television') || rawCat.includes('cartoon') || rawCat.includes('anime') || rawCat.includes('comic')) catKey = 'film_and_tv';
                else if (rawCat.includes('music')) catKey = 'music';
                else if (rawCat.includes('computer') || rawCat.includes('gadget')) catKey = 'tech_and_gadgets';
                else if (rawCat.includes('science') || rawCat.includes('math')) catKey = 'science';
                else if (rawCat.includes('myth')) catKey = 'mythology';
                else if (rawCat.includes('animal')) catKey = 'animals';
                else if (rawCat.includes('history')) catKey = 'history';
                else if (rawCat.includes('geo')) catKey = 'geography';
                else if (rawCat.includes('sport')) catKey = 'sport_and_leisure';
                else if (rawCat.includes('book') || rawCat.includes('art') || rawCat.includes('theatre')) catKey = 'arts_and_literature';

                otdbPool.push(buildSnarkyLiveEntry({
                    id: `live_otdb_${Math.random().toString(36).slice(2)}`,
                    prompt,
                    correct,
                    wrongs,
                    catKey,
                    rawCat,
                    difficulty: q.difficulty || 'medium',
                    sourceLabel: 'OPENTDB'
                }));
            }
        }

        if (rWiki.status === 'fulfilled' && rWiki.value) {
            wikiPool.push(...parseWikiOnThisDay(rWiki.value, now.getMonth(), now.getDate()));
        }

        // Guarantee a fun multi-source mix: take up to 1 Wiki On This Day + 1 Trivia API + 1 OpenTDB first, then fill!
        const picked = [];
        const sourcesUsed = [];
        const tShuf = shuffle(triviaPool);
        const oShuf = shuffle(otdbPool);
        const wShuf = shuffle(wikiPool);

        if (wShuf.length) { picked.push(wShuf.shift()); sourcesUsed.push('Wikipedia On This Day'); }
        if (tShuf.length) { picked.push(tShuf.shift()); sourcesUsed.push('The Trivia API'); }
        if (oShuf.length) { picked.push(oShuf.shift()); sourcesUsed.push('OpenTDB'); }

        const leftovers = shuffle([...tShuf, ...oShuf, ...wShuf.slice(0, 1)]);
        while (picked.length < limit && leftovers.length) {
            picked.push(leftovers.shift());
        }

        const finalLive = shuffle(picked).slice(0, limit);
        // Weave tonight's Fake Sponsor tie-in into at most ONE live question per episode!
        if (sponsor && finalLive.length && Math.random() < 0.7) {
            const target = pick(finalLive);
            target.setup = sponsor.tieIn;
        }

        return {
            questions: finalLive,
            sourcesUsed
        };
    }

    // Track recently seen question IDs in localStorage so 25+ episodes stay completely fresh
    const SEEN_KEY = 'neuro_ydks_seen_v2';
    function getSeen() {
        try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'); } catch { return []; }
    }
    function markSeen(ids) {
        try {
            const merged = [...new Set([...ids, ...getSeen()])].slice(0, 180);
            localStorage.setItem(SEEN_KEY, JSON.stringify(merged));
        } catch {}
    }

    function pickFresh(pool, count) {
        const seen = new Set(getSeen());
        const fresh = shuffle(pool.filter(item => !seen.has(item.id)));
        const stale = shuffle(pool.filter(item => seen.has(item.id)));
        return [...fresh, ...stale].slice(0, count);
    }

    async function buildEpisode({ mode = 'classic' } = {}) {
        const sponsor = pickFresh(FAKE_SPONSORS, 1)[0] || pick(FAKE_SPONSORS);
        let liveLoaded = false;
        let liveSources = [];

        // 4 Standard questions (in Live Mix: blend up to 3 multi-feed live API questions + 1 handcrafted comedy gem!)
        let standardQs = [];
        if (mode === 'live') {
            const { questions: liveQs, sourcesUsed } = await fetchLiveRemixedQuestions(3, sponsor);
            if (liveQs.length >= 1) {
                liveLoaded = true;
                liveSources = sourcesUsed;
                const craftFill = pickFresh(STANDARD_QUESTIONS, Math.max(1, 4 - liveQs.length));
                standardQs = shuffle([...liveQs.slice(0, 3), ...craftFill]).slice(0, 4);
            } else {
                standardQs = pickFresh(STANDARD_QUESTIONS, 4);
            }
        } else {
            standardQs = pickFresh(STANDARD_QUESTIONS, 4);
        }

        // Clone & shuffle choice order on every standard question, and plant the Secret Wrong Answer of the Game on Q3 (index 2)!
        const processedStandards = standardQs.map((q, idx) => {
            const correctText = q.choices[q.answer];
            const wrongs = q.choices.filter((_, i) => i !== q.answer);
            let sponsorBaitIndex = -1;
            let finalChoices;

            if (idx === 2) {
                const keptWrongs = shuffle(wrongs).slice(0, 2);
                finalChoices = shuffle([correctText, ...keptWrongs, sponsor.bait]);
                sponsorBaitIndex = finalChoices.indexOf(sponsor.bait);
            } else {
                finalChoices = shuffle([correctText, ...wrongs]);
            }

            return {
                ...q,
                type: 'standard',
                cashValue: idx === 0 ? 1000 : idx === 1 ? 1000 : idx === 2 ? 2000 : 2000,
                choices: finalChoices,
                answer: finalChoices.indexOf(correctText),
                sponsorBaitIndex
            };
        });

        const disOrDat = {
            ...pickFresh(DIS_OR_DAT_SETS, 1)[0],
            type: 'disordat',
            cashValue: 3500
        };
        disOrDat.items = shuffle(disOrDat.items);

        const gibRaw = pickFresh(GIBBERISH_SETS, 1)[0];
        const gibberish = {
            ...gibRaw,
            type: 'gibberish',
            cashValue: 2000,
            choices: shuffle(gibRaw.choices)
        };

        const squatRaw = pickFresh(SQUAT_ATTACK_SETS, 1)[0];
        const squatAttack = {
            ...squatRaw,
            type: 'squatattack',
            pairs: shuffle(squatRaw.pairs).slice(0, 5),
            cashValue: 2000
        };

        // Mark handcrafted items & sponsor seen so next episode is totally fresh
        markSeen([
            sponsor.id,
            ...processedStandards.filter(q => !q.isLive).map(q => q.id),
            disOrDat.id,
            gibberish.id,
            squatAttack.id
        ]);

        // Classic 7-Round YDKJ Episode Pacing!
        const rounds = [
            processedStandards[0],
            processedStandards[1],
            disOrDat,
            processedStandards[2],
            gibberish,
            processedStandards[3],
            squatAttack
        ];

        return {
            sponsor,
            mode,
            liveLoaded,
            liveSources,
            rounds
        };
    }

    return {
        FAKE_SPONSORS,
        STANDARD_QUESTIONS,
        DIS_OR_DAT_SETS,
        GIBBERISH_SETS,
        SQUAT_ATTACK_SETS,
        TIMEOUT_QUIPS,
        buildEpisode
    };
})();
