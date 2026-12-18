-- Backfill events.lineup for 989 upcoming shows, from each show's
-- title + description (scripts/backfill-lineup.mjs; plan: lineup-2026-12-18T08-01-23.jsonl).
-- Fills only rows still NULL, so a lineup the ingester recorded since wins.
-- '{}' = read, and nobody performing is named.

update public.events set lineup = array['The Neon Prairie Dogs', 'Black Shelton']::text[] where id = '3539c231-fa7a-4d18-b96c-27a411262d52' and lineup is null; -- Xmas Party w/ The Neon Prairie Dogs + Black Shelton
update public.events set lineup = array['Jane Doe (LA)', 'Backseat Plastic', 'Dog Track Wasted']::text[] where id = '7973c8db-b878-4a38-b752-a87ed724e627' and lineup is null; -- Jane Doe (LA) + Backseat Plastic + Dog Track Wasted
update public.events set lineup = array['Couch Dog', 'Dark Dazey']::text[] where id = '8c36fa32-5b4e-428d-8ad6-7ea47091d2b2' and lineup is null; -- Couch Dog
update public.events set lineup = array['The Talbott Brothers']::text[] where id = 'ab1f36ed-ad28-48ca-ae3c-886d16bf27e9' and lineup is null; -- The Talbott Brothers: Borderlands Live Vinyl Release Celebration
update public.events set lineup = '{}'::text[] where id = 'e7e105e0-f1c6-4163-ab34-17a2e43ab05b' and lineup is null; -- Goth Video Dance Night
update public.events set lineup = array['True Loves', 'Peter Knudsen']::text[] where id = 'f9ab36ec-4b72-4e45-b331-cb0c373afb5b' and lineup is null; -- True Loves
update public.events set lineup = array['Mitch & His Merry Melody Makers', 'Buddy Jolly']::text[] where id = '919c4bb4-4bb4-4e5d-87c3-6fdc91cae42a' and lineup is null; -- A Holiday Spectacular with Mitch & His Merry Melody Makers
update public.events set lineup = array['Chelsea Cowley', 'Stacey Hallal', 'Sawyer Hudson', 'Olivia Hughs', 'Steve Hynes', 'Steve Nichols', 'Sue Orchard', 'Krista Wright']::text[] where id = 'd7963757-54a5-48b2-bbda-c52873043134' and lineup is null; -- Improvised Clue! Murder Mystery
update public.events set lineup = '{}'::text[] where id = '4f21af2b-3368-4aad-9952-e9fb5717eab5' and lineup is null; -- 90's Dance Flashback
update public.events set lineup = array['The Secret Light', 'MayRay', 'DJ F']::text[] where id = '5f208ef5-2450-44c7-a39a-f44dfc0f531e' and lineup is null; -- The Secret Light with MayRay and DJ F
update public.events set lineup = array['Beats Antique', 'Savej', 'David Starfire']::text[] where id = '86d89193-37e2-40d5-863f-783fb1905525' and lineup is null; -- Beats Antique
update public.events set lineup = array['DJ Mala', 'Sonido Dead Steady', 'Josefina Del Norte']::text[] where id = 'b6dc18db-bdeb-4602-a476-be1232856f4c' and lineup is null; -- Cumbia Night!
update public.events set lineup = array['Petty Fever']::text[] where id = 'bc130437-41ba-4bc7-b9b0-a85e91f86067' and lineup is null; -- Petty Fever
update public.events set lineup = array['Bodhi Mojo']::text[] where id = 'c2ddcb0c-3bff-48ca-8438-3dca794c76ac' and lineup is null; -- Bodhi Mojo & Friends
update public.events set lineup = array['Domenique', 'DJ Habibti', 'Cosmic Cowgirl']::text[] where id = 'c3f5e312-c429-4fcf-a779-89b8c876af63' and lineup is null; -- Holiday Wubz
update public.events set lineup = array['Magenta Wave']::text[] where id = 'eb3f6a31-140c-49dc-829a-2c0dcadab889' and lineup is null; -- MAGENTA WAVE with guests
update public.events set lineup = '{}'::text[] where id = 'fba2bfa1-1ad1-4688-8bd3-df06bfef780b' and lineup is null; -- PCT Comedy Variety Revue
update public.events set lineup = array['Oregon Koto-Kai']::text[] where id = '863f2503-881a-4906-8fb3-fbebe63208a4' and lineup is null; -- Cultural Performance: Oregon Koto-Kai
update public.events set lineup = array['OBT Orchestra']::text[] where id = 'ba824816-c59b-44da-8407-485f9bb22522' and lineup is null; -- George Balanchine's The Nutcracker® Ballet
update public.events set lineup = array['James Nikolas']::text[] where id = '38778d22-4eb7-4995-997e-abcc1f9ad301' and lineup is null; -- Country Classics with James Nikolas
update public.events set lineup = '{}'::text[] where id = 'a73a920e-b2a6-4cb1-b034-9b0d3fd51089' and lineup is null; -- LGBTQIA+ Improv Jam!
update public.events set lineup = array['Misty Mountain Morris']::text[] where id = 'e28506cd-f4c9-44f5-a644-727fe7eb9098' and lineup is null; -- Winter Solstice Dance-Out
update public.events set lineup = '{}'::text[] where id = 'ee771b40-4990-4670-8ab5-93862f9203ce' and lineup is null; -- Tessi Show - All Ages Show
update public.events set lineup = '{}'::text[] where id = '63842cf0-83a2-4d95-95c7-3dae7039cedc' and lineup is null; -- Dickens Carolers
update public.events set lineup = array['The Love Wanga']::text[] where id = 'e0d4b7a1-1f7c-452c-90a5-460a9c2039a7' and lineup is null; -- The Old Time Diamonds Presents - The Love Wanga
update public.events set lineup = array['LINOY', 'Jay Ringer']::text[] where id = '47abc303-05a7-4708-bbe8-6c00f8850a2c' and lineup is null; -- LINOY - COLORMATCH video premiere with Jay Ringer
update public.events set lineup = array['Moth Daughter', 'Archvile', 'Mad Gods', 'Skyrdy Cat', 'mikasaluvzakira']::text[] where id = '5500633c-07c7-42de-8f73-39fb6a65a245' and lineup is null; -- Moth Daughter, Archvile, Mad Gods, Skyrdy Cat, mikasaluvzakira
update public.events set lineup = array['Inna Kovtun']::text[] where id = '64163118-f192-437a-ac40-7956b7b1536a' and lineup is null; -- The Magic of Ukrainian Christmas: Carols, Traditions & Folk Songs with
update public.events set lineup = array['DTF']::text[] where id = '769a19ba-d6f1-4bf6-9a70-997be3dfddc6' and lineup is null; -- DTF: Deitch, Teitel, Fribush ft members of Lettuce, Dumpstaphunk, & mo
update public.events set lineup = array['Glass Curtains', 'Pleb_Talk', 'Goodtime Cowboy']::text[] where id = 'c9f4cf08-239d-4c49-8c8a-27607b882bef' and lineup is null; -- Pleb_Talk's Fake Christmas
update public.events set lineup = array['Cait Chock']::text[] where id = 'fb483583-8d25-4b8a-ad79-c6aecf24c035' and lineup is null; -- CONVERSATIONAL LUBE: The first LIVE comedy dating show!!
update public.events set lineup = '{}'::text[] where id = '0bf9b2df-745b-41a9-be58-94829fe7239c' and lineup is null; -- Curious Comedy Showdown
update public.events set lineup = array['Aaron Meyer']::text[] where id = '6d03b923-68bb-43eb-92dc-cbf4b4308b2c' and lineup is null; -- Aaron Meyer: Rock The Holidays
update public.events set lineup = '{}'::text[] where id = 'ab844ac0-e491-4e4d-b3bc-a3abc7af59d0' and lineup is null; -- The Siren Theater's Best Christmas Ever!
update public.events set lineup = array['Violet Hex']::text[] where id = 'e261c545-f9da-46aa-8a6f-973aca9ec62a' and lineup is null; -- Pee-wee's Playhouse Christmas Special: A Queer Celebration w/ Drag Sho
update public.events set lineup = array['DJ Andromeda']::text[] where id = 'fe95432d-cf8c-4fd4-8497-18a8911ccbcb' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Nasalrod', 'Gaytheist', 'Creature Party']::text[] where id = '1ab3cec2-8852-4f45-b9e3-7060a641ca15' and lineup is null; -- Nasalrod (7-Inch Release)
update public.events set lineup = array['Rotting Carcass', 'PxVx', 'Miss March', 'Crazy Ben']::text[] where id = '2bd1d89e-f5e3-464c-b682-fca17f833304' and lineup is null; -- Rotting Carcass w/ PxVx, Miss March, Crazy Ben
update public.events set lineup = array['Achemondo', 'Vista House', 'Generifus']::text[] where id = '59881f41-dfd0-4439-b899-6b4956c42e09' and lineup is null; -- Achemondo
update public.events set lineup = array['Pistil', 'Sam Gelband', 'Withholden']::text[] where id = '5ae68aa3-2bd5-4416-9795-dbb78be67018' and lineup is null; -- Pistil, Sam Gelband, and Withholden
update public.events set lineup = array['Fading Signals', 'Ghost Fetish', 'DJ Amargada', 'Kiki LeMeow', 'Rummy Rose']::text[] where id = '8035a3a4-287a-4382-b2fc-f88d6b0fbd78' and lineup is null; -- The Coffin Krampus Nacht
update public.events set lineup = array['Cyrus Nabipoor']::text[] where id = 'afdf86ce-2075-455b-ae54-3bf147511a03' and lineup is null; -- Cyrus Nabipoor's Crescent City Christmas Card
update public.events set lineup = array['Baz Moto']::text[] where id = 'dc3c6d7c-174e-4f9a-8d4c-5a32209301d0' and lineup is null; -- Baz Moto
update public.events set lineup = '{}'::text[] where id = 'f16cc64a-9284-4368-9b2e-4d370e1f5854' and lineup is null; -- VDA Prince Tribute
update public.events set lineup = array['Mohanad Elshieky']::text[] where id = 'f26b4b60-6869-4330-9fc0-21f1f38bebd2' and lineup is null; -- Mohanad Elshieky: Green Books
update public.events set lineup = array['Hearts of Gold', 'The Get Tight!']::text[] where id = 'f51652bf-e3c2-4859-ad14-1ba452ae88a5' and lineup is null; -- Hearts of Gold + The Get Tight!
update public.events set lineup = array['Tenants', 'Reign Cycle', 'DJ Tasty T']::text[] where id = 'eddff38b-7fd9-4a63-989e-656c277d85c7' and lineup is null; -- Dunesday Disco: Tenants with Reign Cycle and DJ Tasty T
update public.events set lineup = '{}'::text[] where id = '96e015ee-e02f-415d-81ce-5eea70c58921' and lineup is null; -- Spill the Tea: Improv Based on Personal True Stories
update public.events set lineup = array['Brad Parsons', 'Scott Law', 'Ned Folkerth', 'Lewi Longmire', 'Kellen Asebroek']::text[] where id = 'cbae75b9-e99b-44ab-bfa5-8eb29656ac39' and lineup is null; -- The New Old Regulars: Parsons / Law / Longmire / Asebroek Band
update public.events set lineup = '{}'::text[] where id = 'f21d6702-35b9-4850-8221-497f7d64c9de' and lineup is null; -- Taylor Fest
update public.events set lineup = array['Brandon Hartt']::text[] where id = 'f55d75ca-d8a0-4f1d-b0ad-44b0b794cdc1' and lineup is null; -- Brandon Hartt
update public.events set lineup = array['Hedex']::text[] where id = '49ce3f7e-a588-42bb-a9b8-aba949586b2c' and lineup is null; -- HEDEX: NU ERA TOUR
update public.events set lineup = array['Nicoleonoscopi']::text[] where id = '5216f5e6-1e65-4cc7-ab4a-50240dd7f7f6' and lineup is null; -- Drag Brunch Hosted by Nicoleonoscopi!
update public.events set lineup = '{}'::text[] where id = '6aed5bed-91f8-4f34-9718-b6aa79a30264' and lineup is null; -- 35th Annual Tuba Christmas Concert
update public.events set lineup = '{}'::text[] where id = 'c4441645-c513-48db-9d9c-24c811061550' and lineup is null; -- Tuba Christmas Concert
update public.events set lineup = array['OBT Orchestra']::text[] where id = 'a0abbac9-082c-4574-b28e-3de2167834f7' and lineup is null; -- George Balanchine's The Nutcracker® Ballet
update public.events set lineup = array['Northwest Vocal Arts']::text[] where id = '6535c20c-01ee-4f80-b299-8060e8d6b081' and lineup is null; -- Voices of Winter: Peace on Earth
update public.events set lineup = array['Holcombe Waller', 'The Careless Whispers', 'China Forbes', 'Gabriel Kahane', 'Arietta Ward', 'Hannah Dimo', 'Wyatt Button']::text[] where id = '1442d813-e799-4f63-8b0d-c84af977571b' and lineup is null; -- A Very George Michael Christmas with Holcombe Waller and Special Guest
update public.events set lineup = array['Group W Trio']::text[] where id = '54c23ca3-e14b-41ff-9035-ac697e99a61d' and lineup is null; -- GluBar + Group W Trio
update public.events set lineup = array['Portugal. The Man', 'Beautiful Freaks', 'Lord Lawrence', '2NDSON', 'Wayne Grey']::text[] where id = '591dad46-ca85-489e-884d-83d1f8660c72' and lineup is null; -- For the Fosters Fest
update public.events set lineup = '{}'::text[] where id = '834cbb81-cb2f-49b9-b999-72f1057fb822' and lineup is null; -- A Very Sinatra Christmas Special
update public.events set lineup = array['Charlie Brown III']::text[] where id = '84340a95-4c74-48e5-80db-e7f462a59458' and lineup is null; -- Charlie Brown III Holiday Show
update public.events set lineup = array['Polyritmo']::text[] where id = '18944d26-54b0-4d17-a004-2699878aafe1' and lineup is null; -- Polyritmo @ Sleigh Love
update public.events set lineup = array['Timmy No Brakes']::text[] where id = '6afb1c0f-68c2-4096-9cb1-8ce6127719c0' and lineup is null; -- Timmy No Brakes
update public.events set lineup = array['Spirit Possession', 'Nightfell', 'Puerta Negra']::text[] where id = '7e9b6405-03ae-4d96-9a76-46ddda960c8b' and lineup is null; -- Spirit Possession (record release), Nightfell, Puerta Negra
update public.events set lineup = array['Almost November', 'Jean Wilder', 'Afraid of Women', 'Screenshot']::text[] where id = '9c87c970-4bb1-47c7-a2b4-66e784e06e63' and lineup is null; -- Almost November, Jean Wilder, Afraid of Women, and Screenshot
update public.events set lineup = array['ComedySportz']::text[] where id = 'aa366f78-0ff1-49b5-9c94-90940d64b0c4' and lineup is null; -- ComedySportz
update public.events set lineup = array['James Rossi and The Christmas Island Band']::text[] where id = '30d45b94-af0d-4f0d-88eb-69af6eff9df0' and lineup is null; -- James Rossi and The Christmas Island Band
update public.events set lineup = array['DJ Andromeda']::text[] where id = '350ae412-a517-4d3d-941a-4c3b0668ce7b' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Buddy Wynkoop', 'The Neon Prairie Dogs', 'Black Shelton']::text[] where id = '4285a8bd-5c89-4705-a5e9-0c861d9f28d3' and lineup is null; -- Xmas Party w/ Buddy Wynkoop + The Neon Prairie Dogs + Black Shelton
update public.events set lineup = '{}'::text[] where id = '53b45e0d-4726-476c-83b1-7e954d5c988b' and lineup is null; -- Curious Comedy Showdown
update public.events set lineup = array['Ben Landsverk']::text[] where id = '9e548718-ffde-4131-b324-84b8517440e7' and lineup is null; -- Snow Bar Chorale
update public.events set lineup = array['James Rossi & The Christmas Island Band']::text[] where id = 'b539bc6e-36bf-44cb-8e08-fb69be5ed908' and lineup is null; -- Holiday Cabaret: Featuring James Rossi & The Christmas Island Band
update public.events set lineup = array['Jamoke', 'Cranefist', 'Appendage', 'Burner Phone']::text[] where id = '011be3b7-044b-4668-849f-e2f097042940' and lineup is null; -- Jamoke & more
update public.events set lineup = array['Kadabra', 'Moon Destroys', 'Death Parade']::text[] where id = '24e7d51c-ad6b-490c-810c-dd27967a9c6b' and lineup is null; -- KADABRA, Moon Destroys, Death Parade
update public.events set lineup = array['Bossa PDX']::text[] where id = '1485c637-93be-4702-ac33-e378e113a71a' and lineup is null; -- Bossa PDX Plays Roberto Menescal
update public.events set lineup = array['Kerry Politzer', 'Bossa PDX']::text[] where id = '3ba74455-05ce-4fb2-8e2b-e95225ccc847' and lineup is null; -- Kerry Politzer and Bossa PDX
update public.events set lineup = array['The PNW Stompeders']::text[] where id = 'd9f91c64-c05e-4a42-8635-2d7a93fcb4bd' and lineup is null; -- The PNW Stompeders - Line Dance Night
update public.events set lineup = array['Honey Revenge', 'Dead Poet Society', 'HUNNY', 'Broadside']::text[] where id = '467c5417-ca5e-4c04-9d6c-f45101a86214' and lineup is null; -- Honey Revenge x Dead Poet Society
update public.events set lineup = array['Mel Brown B3 Organ Group']::text[] where id = '8df172ff-a37d-4ed1-8ba9-d5a0650af1d4' and lineup is null; -- MEL BROWN B3 ORGAN GROUP - Jazz Titan Thursdays
update public.events set lineup = array['Trevor Fitzpatrick']::text[] where id = '980a0424-5bfe-4dc8-881f-aa079fe461b0' and lineup is null; -- The Duke Of Cello
update public.events set lineup = array['Jinkx Monsoon', 'BenDeLaCreme']::text[] where id = '177df249-cf60-4065-b674-97a5f0b46aff' and lineup is null; -- The Jinkx & DeLa Holiday Show
update public.events set lineup = array['Harlow Quinzel', 'Ry Bred', 'Nicole Onoscope']::text[] where id = '33dae833-cfda-48bb-883b-17dd7dcbd13a' and lineup is null; -- Pee-wee's Playhouse Christmas Special: A Queer Celebration w/ Drag Sho
update public.events set lineup = array['Oregon Symphony']::text[] where id = 'f1e0b5e0-dd96-4fe0-866e-257314bc5be2' and lineup is null; -- Holiday Brass
update public.events set lineup = array['DJ Andromeda']::text[] where id = 'f79cf7d1-4498-461c-8c06-47fc5c8a6ea6' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['YOB', 'Wayfarer']::text[] where id = '3615ce3b-de34-4044-8471-dbe7f8b634ab' and lineup is null; -- YOB
update public.events set lineup = '{}'::text[] where id = '4dfb961d-f8b2-4d48-83c7-462d981dea83' and lineup is null; -- Portland Songwriters Guild: Holiday Hits Vol. 5
update public.events set lineup = array['Eelke Kleijn']::text[] where id = '69f195d1-3a10-40bb-a2ec-0e5355fc3257' and lineup is null; -- Eelke Kleijn
update public.events set lineup = array['harmless.light', 'leyton', 'lil.t4t', 'gorelizard', 'Gia']::text[] where id = '1d54893a-702c-461d-910d-892e59d4229e' and lineup is null; -- Green Peppermint Princess Party
update public.events set lineup = array['Kyle Linneman']::text[] where id = '55ccdb5e-5038-4386-a505-8880d0ac47c3' and lineup is null; -- Kyle Linneman Holiday Show
update public.events set lineup = array['Clodewerks', 'Waffle Taco', 'Couch Brass']::text[] where id = 'd67b2c3d-2fb8-43bf-8124-fc31690302a7' and lineup is null; -- Classy Brassy with Clodewerks | Waffle Taco | Couch Brass
update public.events set lineup = '{}'::text[] where id = 'dbc111fd-2ffc-421a-b44c-047b43c8933d' and lineup is null; -- The Great Figgy Pudding Caroling Competition
update public.events set lineup = array['Austin Ford Quintet', 'Noah Myers']::text[] where id = '29db4b3a-83ed-40e9-b97f-774c2ce5a782' and lineup is null; -- Austin Ford Quintet Featuring Noah Myers
update public.events set lineup = array['Timmy No Brakes']::text[] where id = '034ae7f7-aebc-43f4-82a6-6c49e28fbbe3' and lineup is null; -- Timmy No Brakes
update public.events set lineup = array['Dr. Brady Smith']::text[] where id = '1c05556a-4c60-4327-9000-2ea9ae31cf4a' and lineup is null; -- Dr. Brady Smith
update public.events set lineup = array['Gutbath', 'Blasphemous Act', 'Odios', 'Deceased Fasciculation', 'Enshrouded']::text[] where id = '207fc4f3-3bfa-450f-9652-726c30a91ea7' and lineup is null; -- Gutbath w/ Blasphemous Act, Odios, Deceased Fasciculation, and Enshrou
update public.events set lineup = array['The Slightest Bits', 'Amy Beth and Thee Creeps', 'Ashby Bison', 'Coco']::text[] where id = '20ca5ab9-114d-46d6-9378-8a78e102f187' and lineup is null; -- The Slightest Bits Record Release Show
update public.events set lineup = array['Portland Baroque Orchestra', 'Ruben Valenzuela', 'Elijah McCormack', 'Courtney Fletcher', 'Katherine Goforth', 'Daniel Myers']::text[] where id = '2fdda578-4273-406d-bc90-6e221ab5e884' and lineup is null; -- Christmas Concert: Vivaldi's Gloria
update public.events set lineup = array['Jackpott', 'Dancers Ave', 'Babi']::text[] where id = '39ff6e90-b156-4779-85f3-5b9f2118fa0e' and lineup is null; -- A Solstice + Stevie Nicks Celebration
update public.events set lineup = array['Tomboy', 'Ry Bred', 'Harlow Quinzel', 'Jay Colby', 'Mr. E. Smokez', 'Rosie Cakes', 'Shandi Evans', 'T''Kara Campbell Starr']::text[] where id = '3c3baeb5-c12e-4309-969c-d6c1f6aac33e' and lineup is null; -- THAT'S CAMP! The Holiday Disrespectacular
update public.events set lineup = array['DJ Andromeda']::text[] where id = '060cc150-432d-4b86-b7d5-51d925b89c4c' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = '{}'::text[] where id = 'eb46f82b-7231-4915-a1e3-fd55cb5a17e1' and lineup is null; -- All Ages Line Dance Lesson at the Cascade Grill
update public.events set lineup = '{}'::text[] where id = 'cbeaf46c-77b3-4622-b634-842a1dccf10f' and lineup is null; -- Candlelight: Christmas Classics
update public.events set lineup = array['Mx. Dahlia Belle', 'Grant Leavitt', 'Will Ness']::text[] where id = '0f9b8b0e-2763-4d54-8163-f2c594d66f46' and lineup is null; -- It Gets Dark
update public.events set lineup = array['Charli Cheek', 'NORIO', 'Gu4fy']::text[] where id = '370ac963-6d02-4c44-8229-f32f2e0b28b6' and lineup is null; -- Charli Cheek, NORIO, Gu4fy
update public.events set lineup = array['Mijo']::text[] where id = '6aec0179-0496-40eb-8bd7-e1e3a24e9c2e' and lineup is null; -- Mijo @ Sleigh Love
update public.events set lineup = '{}'::text[] where id = 'abdf5d2a-a5e4-44e7-a893-30dd1273a3af' and lineup is null; -- Pajama Line Dance Party
update public.events set lineup = array['ComedySportz']::text[] where id = 'b34df3fe-1a6e-4e55-b3c9-ace8296e61fc' and lineup is null; -- ComedySportz
update public.events set lineup = array['Riley Burrows']::text[] where id = 'bb9c73bf-4933-4d99-b52a-2bff1fba6b66' and lineup is null; -- Drag Bingo Featuring Riley Burrows
update public.events set lineup = array['Dunn Otter', 'The Derry Aires', 'Smol Snail Snorchestra']::text[] where id = 'c7bde43a-1db8-4ca8-97d8-2f28fa2728b1' and lineup is null; -- PDX Celtic Holiday Celebration
update public.events set lineup = array['Kelly Ryan']::text[] where id = '5b3134b0-07bf-4869-8f52-ffcaa8ecec31' and lineup is null; -- The Neon Room at Helium: Kelly Ryan
update public.events set lineup = array['DJ Andromeda']::text[] where id = '778a851a-6acf-4908-b789-9afeaaf19c64' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = '{}'::text[] where id = '9971be2a-f7a1-48e1-b85a-9a34e222b58f' and lineup is null; -- Curious Comedy Showdown
update public.events set lineup = array['Don Gavitte', 'James Hartenfeld', 'Lynette Manning', 'Cimberly Nickell']::text[] where id = 'cc1eb6bb-6947-4359-8def-41689430c4d8' and lineup is null; -- Holiday Rehab Comedy Show
update public.events set lineup = array['Portland Youth Philharmonic']::text[] where id = 'f4489fd7-da8b-4474-a69a-ce1687286fbe' and lineup is null; -- Classical Top Ten - 65th Annual Concert-at-Christmas
update public.events set lineup = array['Marcia Bassett & St Celfer', 'Nowhere Flower', 'The Tenses']::text[] where id = '16e80d0c-03fd-41a4-89b8-c1e2a52ce5d3' and lineup is null; -- Marcia Bassett & St Celfer + Nowhere Flower + The Tenses
update public.events set lineup = array['Mawmie', 'Lyta Blunt', 'Seven', 'Angel Darko', 'Mona Chrome', 'Vegas Flights', 'Synciere Love', 'Estrella Muñekita', 'Rosie Cakes', 'Eden Fatale', 'Big Bawdy Benz']::text[] where id = '8e654227-becc-4406-bccd-788e1d4ff8a0' and lineup is null; -- A Night In Vice City w/ Jaden Maria Selena and Euphoria Presents
update public.events set lineup = array['Carny Cumm', 'Zap Pack', 'Assistant Manager', 'Fo/Po']::text[] where id = 'b9b913d0-6700-4b39-94a5-b4d8d253a2c7' and lineup is null; -- Carny Cumm/Zap Pack/Assistant Manager/Fopo
update public.events set lineup = array['DJ West End']::text[] where id = 'bc1999eb-34e6-4b7b-92c8-6e4eb190f871' and lineup is null; -- Pump Up the Jam
update public.events set lineup = '{}'::text[] where id = '37a7dc7d-01df-4cbe-9645-ad675bbbc793' and lineup is null; -- PCT Comedy Variety Revue
update public.events set lineup = array['Lab Rat', 'War Hero', 'Conspire', 'American Spectrum']::text[] where id = '732d7590-60ca-4724-998f-a7cdf41bc4e0' and lineup is null; -- Lab Rat & more
update public.events set lineup = array['Jerry''s Pickle']::text[] where id = 'f289cdf7-60ed-447e-ad5c-0433cfe0714e' and lineup is null; -- Jerry's Pickle
update public.events set lineup = '{}'::text[] where id = '332a4296-3da0-4247-828d-5d983f9c8644' and lineup is null; -- A Brunch Affair PDX: Drag & Burlesque
update public.events set lineup = array['Muddy Creek']::text[] where id = 'dc499132-6e4f-4241-80b3-5f2b96ffc69d' and lineup is null; -- Country Classics with Muddy Creek
update public.events set lineup = '{}'::text[] where id = 'cf1f884a-883f-4bcb-bfe3-32947e0fc9d8' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = array['Iron Skillet']::text[] where id = 'f904d542-330f-46a2-8a42-d9f7b0689459' and lineup is null; -- Iron Skillet
update public.events set lineup = array['Isabeau Waia''u Walker']::text[] where id = 'f913c933-c22f-4524-a5a1-a4d5aa22f8e9' and lineup is null; -- Monthly Open Mic at the Off Beat
update public.events set lineup = array['Mel Brown B3 Organ Group']::text[] where id = '27484fdf-1ea2-4df8-88fd-bf9a7d7fa945' and lineup is null; -- Mel Brown B3 Organ Group
update public.events set lineup = '{}'::text[] where id = 'bfc4e9ff-9e80-44a1-a87b-9a4a1cc6a0c5' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = array['Timmy No Brakes']::text[] where id = '2bb24aa4-80fe-4c3e-bfd0-4a3aacc6843a' and lineup is null; -- Timmy No Brakes
update public.events set lineup = array['Cedric Watson']::text[] where id = '33eee280-ac62-484f-b6b8-66e806918a3c' and lineup is null; -- Cedric Watson Creole Christmas
update public.events set lineup = array['Shoulda Booked B', 'Pounce', 'OG Too']::text[] where id = '48f3afce-e7d0-4b2f-869b-5268c6726ffc' and lineup is null; -- Velvet Blends
update public.events set lineup = '{}'::text[] where id = 'c15b4b02-a475-4aee-9734-6682fc30a910' and lineup is null; -- Loosewig Jazz Series hosted by Brent Follis
update public.events set lineup = array['Constant Debauchery', 'Kiss Me Kiss Me Kiss Me', 'Precious Machinery']::text[] where id = 'ca783551-b665-4fce-97c7-1ff4c12b30c8' and lineup is null; -- Gothmas: Constant Debauchery (Depeche Mode), Kiss Me Kiss Me Kiss Me (
update public.events set lineup = array['Heather Pasternak']::text[] where id = 'e82aa9b1-9ff2-4e3a-b598-fd888f750406' and lineup is null; -- The Neon Room at Helium: Heather Pasternak
update public.events set lineup = array['Larry Yes', 'Sandy Street Stompers', 'Myla King']::text[] where id = '0ea5d80e-c3d7-46ee-877b-b00d55abc234' and lineup is null; -- Larry Yes, Sandy Street Stompers, Myla King
update public.events set lineup = array['Junkface', 'Happy Sad Face']::text[] where id = '3b2eb8b8-c5e4-489b-a2dc-e2fca106b992' and lineup is null; -- Junkface + Happy Sad Face (LA)
update public.events set lineup = array['Locuust', 'zurray!', 'mintwhisper']::text[] where id = '3d9a4187-8490-4d43-b507-1d9ee0947f47' and lineup is null; -- Locuust + zurray! + mintwhisper (dj set)
update public.events set lineup = array['The Shivas', 'Bijoux Cone']::text[] where id = '99ad1516-bf28-4c91-a34d-1c9e685b160b' and lineup is null; -- The Shivas
update public.events set lineup = array['Casual Eddie', 'Dominic Robison']::text[] where id = 'b5f782b6-ba19-4a5d-90c9-92ebfd7ac202' and lineup is null; -- Casual Eddie with Special Guest Dominic Robison
update public.events set lineup = array['Norman Sylvester', 'Ural Thomas', 'Arietta Ward']::text[] where id = 'cb8db692-901e-43d6-9a26-de13f4ca77ca' and lineup is null; -- Stumptown Soul Holiday Spectacular
update public.events set lineup = array['Early Moods', 'H.O.G.', 'Stainless']::text[] where id = '41fdf426-d577-4724-be14-a4d71d7ab445' and lineup is null; -- Early Moods, H.O.G., Stainless
update public.events set lineup = '{}'::text[] where id = 'a7205d0d-383f-4aac-830b-5b73cb83e770' and lineup is null; -- Side Quest
update public.events set lineup = array['Feather Dusted']::text[] where id = '8b379f39-9d43-466b-97de-00d17ba93c02' and lineup is null; -- Sunday Service Weekly Drag Show
update public.events set lineup = array['Magic Luscious Spirit Sounds']::text[] where id = 'd9853dba-69f7-4af4-af91-5f2f5768d12a' and lineup is null; -- Magic Luscious Spirit Sounds
update public.events set lineup = array['OBT Orchestra']::text[] where id = 'f7bd2afd-28be-4596-80d1-489e0efd1779' and lineup is null; -- George Balanchine's The Nutcracker® Ballet
update public.events set lineup = array['Drunken Angel']::text[] where id = '19d0ca4e-6777-4de0-953d-24ab6e84d8d9' and lineup is null; -- Drunken Angel
update public.events set lineup = array['Tony Glausi Quartet']::text[] where id = '75bab769-6744-4983-90d4-194686f85494' and lineup is null; -- Tony Glausi Quartet
update public.events set lineup = '{}'::text[] where id = '37b1b2bb-0521-488c-91c2-c5adb3f01802' and lineup is null; -- Christmas Concert: Almost There
update public.events set lineup = array['Rotting Carcass', 'Miss March', 'Crazy Ben']::text[] where id = '56066fad-0c50-4b81-abe6-551527c8c5b5' and lineup is null; -- Rotting Carcass, Miss March, Crazy Ben
update public.events set lineup = array['Butterchurch // Smörkyrka']::text[] where id = 'b1697519-4256-4610-b4df-fc226855e11b' and lineup is null; -- Winter Solstice Celebration
update public.events set lineup = array['The Windshields (Wipers)']::text[] where id = '6de90e96-1068-41a7-89ff-91c6445919d2' and lineup is null; -- The Windshields (Wipers) w/ Karaoke
update public.events set lineup = array['MAE.SUN', 'Omari Jazz']::text[] where id = 'a1df8cfd-2358-49e8-b71c-02cdb5403312' and lineup is null; -- MAE.SUN 6th Annual Winter Solstice Party
update public.events set lineup = '{}'::text[] where id = 'f581bb25-f466-4184-9ffc-ce06a38df886' and lineup is null; -- Motown On Mondays
update public.events set lineup = array['OBT Orchestra']::text[] where id = 'e71cc989-b857-4978-8a20-f1327a6707e5' and lineup is null; -- George Balanchine's The Nutcracker® Ballet
update public.events set lineup = array['Orofino', 'Coco', 'Angel Marie', 'Passing By']::text[] where id = '05a6b461-1f31-455f-8e94-4246f0b6d11e' and lineup is null; -- Orofino, Coco, Angel Marie, Passing By
update public.events set lineup = '{}'::text[] where id = '5a7faadf-1a81-4911-bdf7-e1aa5bc6c872' and lineup is null; -- Bluegrass & Brews
update public.events set lineup = array['Andrea Wild']::text[] where id = 'ff1c28ef-fd06-40a3-a5f7-1cfa79cd6d90' and lineup is null; -- Wassail Night: A Winter Solstice Celebration in Song
update public.events set lineup = array['Countryside Ride']::text[] where id = '7841d5c4-b852-4002-a075-d462b32cc64d' and lineup is null; -- Two-Step Tuesday with Countryside Ride and Dance Lessons with Robbie
update public.events set lineup = '{}'::text[] where id = '0a5be20b-c8ef-4af4-8e6e-983af80e78b4' and lineup is null; -- GluBar the HOliday Pop Up Bar
update public.events set lineup = '{}'::text[] where id = '2e05876b-c577-46e2-bc78-cc2720500da8' and lineup is null; -- Open Mic Night
update public.events set lineup = array['DJ Lampshade']::text[] where id = '44eb44d3-ded2-4ac6-a421-d7f2c9d05d6b' and lineup is null; -- Symmetry
update public.events set lineup = array['OBT2']::text[] where id = '9d7debd8-2b52-4c24-86cf-bd64997befea' and lineup is null; -- Storybook Nutcracker – Sensory-Friendly Performance
update public.events set lineup = array['OBT Orchestra']::text[] where id = '96566f95-0a80-42e3-a400-d30946e9da9c' and lineup is null; -- George Balanchine's The Nutcracker® Ballet
update public.events set lineup = array['The Best Intentions']::text[] where id = '20f97c51-e8d3-450a-9aa6-9170b0a78ce1' and lineup is null; -- The Best Intentions at LaurelThirst Public House
update public.events set lineup = array['Ant Kash', 'King E.D.O', 'Drew Dru', 'BBN Bosko', 'Burbya', 'Tai$hoku', 'Cask3tt', 'Ashden Rain', 'Bxbymarr']::text[] where id = '03bca96b-cb04-44f8-a305-27abeafb8a81' and lineup is null; -- Ant Kash, King E.D.O, Drew Dru, BBN Bosko, Burbya, Tai$hoku, Cask3tt A
update public.events set lineup = array['The Dickens Carolers']::text[] where id = '45063519-41c8-4f8d-9121-82161b433f3f' and lineup is null; -- Dickens Carolers
update public.events set lineup = array['Nosewitheyes', 'Miz Kitty', 'Space Cadet', 'Black Shelton']::text[] where id = '4e035dee-5615-4fe3-afd3-ea436b5121a4' and lineup is null; -- Xmas Dance Night w/ DJ's Nosewitheyes + Miz Kitty + Space Cadet + Blac
update public.events set lineup = array['William Surly & the Barroom Gospel', 'Keston Brouillette & the Pickled Hearts']::text[] where id = 'd444b3ef-2959-4bd1-bc88-bc48a8cb8782' and lineup is null; -- Whiskey Wednesday with William Surly & the Barroom Gospel and Keston B
update public.events set lineup = array['DJ Lissex']::text[] where id = '83f41190-050e-4af1-bec2-01f7e202c5af' and lineup is null; -- Alterlatino Night!
update public.events set lineup = array['Shay Baca']::text[] where id = 'ff401baa-5f84-4b5f-b1ee-14e1bf7a035b' and lineup is null; -- House Wednesday
update public.events set lineup = '{}'::text[] where id = '7c6b3767-aaaa-4de2-8574-2e695af676ef' and lineup is null; -- Open Court - Improv Jam
update public.events set lineup = array['OBT Orchestra']::text[] where id = '775afc74-2136-44d7-bfe7-7e1f6a285363' and lineup is null; -- George Balanchine's The Nutcracker® Ballet
update public.events set lineup = array['DJ Andromeda']::text[] where id = '33cdd52f-8098-4529-b239-94d20415cb6b' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = '{}'::text[] where id = '5a730c58-fd90-44ef-997e-b514ca9f88fd' and lineup is null; -- Mosaic Complex - Improv Comedy
update public.events set lineup = '{}'::text[] where id = '0f0e79d0-3b1a-4e35-8c2c-90061d5e95ac' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = array['Kelly Ryan']::text[] where id = '3a748150-aeb6-413b-9807-be9aef9bc747' and lineup is null; -- The Neon Room at Helium: Kelly Ryan
update public.events set lineup = array['Storm Large', 'Amber Martin', 'Holcombe Waller', 'Poison Waters']::text[] where id = '830a68f1-fd43-4fc9-b37d-a853ad3e9136' and lineup is null; -- The Storm Large Holiday Ordeal
update public.events set lineup = array['Casual Eddie', 'Dominic Robison']::text[] where id = 'd3c4dfc0-361d-47be-8afd-5a9a0154c5a8' and lineup is null; -- Casual Eddie with Special Guest Dominic Robison
update public.events set lineup = array['No Leaders, Please!', 'Let Them Eat Horses', 'The May After']::text[] where id = '17a29988-4701-4bb9-8f34-07aca5450c3a' and lineup is null; -- No Leaders, Please! • Let Them Eat Horses • The May After • AND LOCALS
update public.events set lineup = array['The Saratoga St. Band', 'Dovetail', 'Ona']::text[] where id = '5214eae1-b425-4cfc-acb3-292df1d9a95e' and lineup is null; -- The Saratoga St. Band, Dovetail, Ona
update public.events set lineup = '{}'::text[] where id = 'afb43ced-bc42-4c51-9945-0fa5853e1376' and lineup is null; -- Kelly's Olympian and VLVT Heart Records Presents Open Mic Night
update public.events set lineup = array['Kelly Ryan']::text[] where id = '6156aeed-36da-4e13-bd93-09534eb4f2c6' and lineup is null; -- The Neon Room at Helium: Kelly Ryan
update public.events set lineup = '{}'::text[] where id = 'aa767b6e-12b9-4524-a9db-08ac04b47135' and lineup is null; -- Motown On Mondays
update public.events set lineup = array['Jeremy James Meyer', 'Adria Sharkey', 'Matt Mitchell']::text[] where id = 'ee3c0b92-5194-45d7-8f2f-fdfc3f938209' and lineup is null; -- Jeremy James Meyer / Adria Sharkey / Matt Mitchell / + friends
update public.events set lineup = array['Kat Edmonson']::text[] where id = '285aec24-ab00-426a-bbf6-c2635634ff93' and lineup is null; -- Kat Edmonson
update public.events set lineup = array['Mile45', 'Steevee Von Schneedle', 'Redfishbluefish', 'Pepper Von Lette', 'Dugcashire']::text[] where id = 'e2b2c2ba-e51a-46fd-8c13-8f877acbbfe1' and lineup is null; -- Mile45 Mixed Bill Toy Drive
update public.events set lineup = '{}'::text[] where id = 'e90e5ed4-14f2-4fc0-afa4-fc871d85fa4d' and lineup is null; -- Bluegrass & Brews
update public.events set lineup = array['xBulletNymphx', 'PLMS']::text[] where id = 'b7e48d45-eca8-4982-820c-a40d2c384fae' and lineup is null; -- Melt The Sound, Melt The System
update public.events set lineup = array['Countryside Ride']::text[] where id = 'bef46ec1-55d7-4741-b063-b94681cd473e' and lineup is null; -- Two-Step Tuesday with Countryside Ride and Dance Lessons with Robbie
update public.events set lineup = array['Alexa Lee', 'Fleur Du Mal', 'Etta Dean']::text[] where id = '0e0b2ff3-0677-453d-8f87-a57691b9078a' and lineup is null; -- Alexa Lee, Fleur Du Mal, Etta Dean
update public.events set lineup = '{}'::text[] where id = '9a47a592-b845-43b4-9d59-fbb53450c9a1' and lineup is null; -- Open Mic Night
update public.events set lineup = array['DJ Lampshade']::text[] where id = '90e09655-781f-47eb-8dce-4d388c7244a0' and lineup is null; -- Symmetry
update public.events set lineup = array['Hardy Bourbon', 'Bureya', 'Tuff Z IGY', 'Drew Dru', 'TH', 'DJ Ruskii']::text[] where id = '15a0ee50-d983-45df-8e15-ccf5f16d114a' and lineup is null; -- New Years Show / Hardy's Album Pre-Release
update public.events set lineup = array['Oregon Symphony']::text[] where id = '0376f169-b66e-47c3-b214-8f346dcb5d92' and lineup is null; -- New Year's Eve with Beethoven's Ninth
update public.events set lineup = array['High On Fire', 'Zeke']::text[] where id = 'e6cfc786-7a4b-401f-ac4a-6cf0d7831ae3' and lineup is null; -- High On Fire
update public.events set lineup = array['Toy Machine', 'Mat Randol', 'Lana Shea', 'Luvjonez', 'Tux']::text[] where id = '311e0357-c71c-4816-b4f6-2e4d5b9b20b9' and lineup is null; -- Thirsty City
update public.events set lineup = array['William Surly & the Barroom Gospel', 'Keston Brouillette & the Pickled Hearts']::text[] where id = '407c3b92-493f-4ab2-8583-bbd83f355b5b' and lineup is null; -- Whiskey Wednesday with William Surly & the Barroom Gospel and Keston B
update public.events set lineup = array['Shay Baca']::text[] where id = 'd6b6fb9c-bd13-4c28-ab8b-9ba6f8aaeeb8' and lineup is null; -- House Wednesday
update public.events set lineup = '{}'::text[] where id = '6d0e10b4-2ecc-48a2-8b9f-0e6417636603' and lineup is null; -- Open Court - Improv Jam
update public.events set lineup = array['Yak Attack']::text[] where id = '08c90bf9-3642-46ee-a2b7-1446426a37c0' and lineup is null; -- New Year's Eve with Yak Attack
update public.events set lineup = array['Mikal William & Friends']::text[] where id = '2fa5f5b8-c18e-48ea-9e4a-f13a413e9b29' and lineup is null; -- NYE at Sugar Hill
update public.events set lineup = array['Jerry Joseph & The Jackmormons']::text[] where id = '360ad9d7-a2d9-4a25-96f4-73d7cdc769b6' and lineup is null; -- Jerry Joseph & The Jackmormons
update public.events set lineup = '{}'::text[] where id = '4ce26c0f-2c0f-4c96-ae5b-49c3d4389ab3' and lineup is null; -- Wonderlove's 007 NYE Celebration!
update public.events set lineup = array['Hit Machine']::text[] where id = '7b8b5277-043e-47f6-85d6-8b0ed2426e55' and lineup is null; -- New Year's Eve Party w/ Hit Machine
update public.events set lineup = '{}'::text[] where id = 'b27ec1d9-85c1-4ea4-86f2-8128d11ed44b' and lineup is null; -- Portland New Year's Eve Party Cruise
update public.events set lineup = array['Yak Attack']::text[] where id = 'bf051824-24bd-4e69-a8fd-99a13210a402' and lineup is null; -- New Year's Eve with Yak Attack (Downstairs Lounge)
update public.events set lineup = array['Nonbinary Girlfriend', 'One Hundred Billionths Of A Second', 'Girlgloyle']::text[] where id = 'ca41d35a-67b1-4594-b4f4-8877b73cfa89' and lineup is null; -- NONBINARY GIRLFRIEND
update public.events set lineup = array['The Stronks', 'Pacific Monkeys', 'LSD Sound System']::text[] where id = 'dcb76f2c-2fd5-4866-9792-60915aa8b411' and lineup is null; -- New Years Sleaze w/ The Stronks + Pacific Monkeys + LSD Sound System
update public.events set lineup = array['Paul Goodyear']::text[] where id = 'e7dca907-969f-428f-962a-e16923296a18' and lineup is null; -- Bearracuda Portland NYE: 2027!
update public.events set lineup = '{}'::text[] where id = 'e93f3660-11b5-47d6-8461-9a7774af8135' and lineup is null; -- 2000s New Year's Eve Y2K Ball / 2010s in Lola's Room
update public.events set lineup = array['The Bridge City Sinners', 'Riley Downing', 'Roselit Bone']::text[] where id = 'eb175c67-a3df-459b-8179-df04a1842a76' and lineup is null; -- The Bridge City Sinners
update public.events set lineup = array['Lab Rat', 'War Hero', 'Conspire', 'American Spectrum']::text[] where id = 'f93c7fb8-2d09-4cbf-b645-29952119aad3' and lineup is null; -- Lab Rat & more
update public.events set lineup = '{}'::text[] where id = '598e3e04-6e6f-4b4c-b830-f9f9d15cf263' and lineup is null; -- NYE w/ Barn & Friends
update public.events set lineup = '{}'::text[] where id = '6f5112f7-ce97-4924-9105-c787573848e3' and lineup is null; -- Naughty Bits New Year's Party! Adults-Only Improv and Party
update public.events set lineup = '{}'::text[] where id = '74f1caa8-e20c-4b95-9741-a38511a0c119' and lineup is null; -- Kiss on the Lips - Departure NYE
update public.events set lineup = array['DJFlow206', 'DJR2', 'Shado', 'Cherry']::text[] where id = 'fbd5318d-a04b-430f-9f37-2bfa3833b981' and lineup is null; -- NYE Y2K Edition
update public.events set lineup = array['Verde Babii', 'MGM Flash']::text[] where id = '86e7f68f-8432-48dc-940d-343ae814fb28' and lineup is null; -- Verde Babii & MGM Flash + Friends
update public.events set lineup = '{}'::text[] where id = 'fd45845a-1cbc-462f-b614-ce32c843f023' and lineup is null; -- ComedySportz
update public.events set lineup = array['One Gladiator Fifty Leopards', 'Claire', 'Talking Doll', 'Dial']::text[] where id = '142fd16d-da8a-4616-86bb-cf29ae819ef6' and lineup is null; -- One Gladiator Fifty Leopards, Claire, Talking Doll, Dial
update public.events set lineup = '{}'::text[] where id = '40654f63-4ff2-42d4-bde5-13fb937401a7' and lineup is null; -- Curious Comedy Showdown
update public.events set lineup = array['DJ Andromeda']::text[] where id = '7ba692b9-ee7e-485a-937a-aed51c432865' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = '{}'::text[] where id = '80b08366-ba51-4e49-913f-4448cd8a411e' and lineup is null; -- Decadent 80s Dance Party
update public.events set lineup = array['Jerry Joseph and the Jackmormons', 'Ezra Meredith']::text[] where id = '878049e6-be91-41b9-b71b-66b6dc2e26a1' and lineup is null; -- Jerry Joseph and the Jackmormons with Ezra Meredith
update public.events set lineup = array['The Disco Biscuits']::text[] where id = 'b904bf8d-7f8d-4c42-a7b4-26665450ae1c' and lineup is null; -- The Disco Biscuits
update public.events set lineup = array['ComedySportz']::text[] where id = '4381cdc0-672b-4121-834e-c4bc18370360' and lineup is null; -- ComedySportz
update public.events set lineup = array['Adverse Effects', 'Korvyne', 'Steevee Von Schneedle', 'Mingus Maps', 'Red Fish Blue Fish']::text[] where id = '63983f53-2dd8-4ee5-b271-fdae1fb46cd4' and lineup is null; -- Extreme New Years Eve Extravaganza
update public.events set lineup = array['Easy Egg']::text[] where id = 'cd51781c-6f56-43d8-9182-b54c19aa9b4f' and lineup is null; -- QuarterWorld NYE Extravaganza 2027
update public.events set lineup = array['Logan Guntzelman']::text[] where id = 'ee9518ae-f519-437c-8788-86af58d08049' and lineup is null; -- The Neon Room at Helium: Logan Guntzelman
update public.events set lineup = '{}'::text[] where id = '651b3732-635d-4032-92ab-a7f5c5e19590' and lineup is null; -- New Year's Eve Dance Party
update public.events set lineup = array['Greg Fitzsimmons']::text[] where id = 'e84c36b4-fdc6-4fcc-8d59-38b684492002' and lineup is null; -- Helium Presents: New Year's Eve with Greg Fitzsimmons
update public.events set lineup = array['Oregon Symphony']::text[] where id = 'f9220f36-986e-40d0-bc8c-262d4163277a' and lineup is null; -- New Year's Eve with Beethoven's Ninth
update public.events set lineup = array['Well & Good DJ Crew', 'DJ Lissex', 'DJ Lu']::text[] where id = '1149f621-c13b-4af0-9d68-8dabcdf69e9e' and lineup is null; -- Death on the Dancefloor
update public.events set lineup = array['The Disco Biscuits']::text[] where id = '17a57568-1278-447f-bc9b-944aaa126db1' and lineup is null; -- The Disco Biscuits NYE
update public.events set lineup = '{}'::text[] where id = '267542ca-deab-420b-8014-26f274d7855f' and lineup is null; -- La Gran Danza Del Selector @ Sleigh Love
update public.events set lineup = array['DJ NoN']::text[] where id = '2b9da6d5-26f6-4d87-b44a-a85f7a5fcfbb' and lineup is null; -- Flashback New Year's Eve with DJ NoN
update public.events set lineup = array['Jenny Don''t and the Spurs']::text[] where id = '5be8160d-7d4c-49d2-bbe5-04564700627e' and lineup is null; -- Jenny Don't and the Spurs Cowboy Prom NYE
update public.events set lineup = '{}'::text[] where id = '613d8ddd-8429-49ea-b650-fbe43ebef29a' and lineup is null; -- EYE CANDY NYE - Dueling Piano Show
update public.events set lineup = '{}'::text[] where id = '67113372-fd61-40f1-a14f-1fc1484a6dfb' and lineup is null; -- Woodlark Hotel x Moxy NYE 2026
update public.events set lineup = array['Gata Galáctica', 'DJ Amargada', 'Dreckig', 'Lucha Luna']::text[] where id = '8a70d36b-682a-40d6-b548-005c16b6d89c' and lineup is null; -- Tropical Latin Goth Club NYE Pari
update public.events set lineup = array['Sludge Formation', 'Creep O-Negative']::text[] where id = '8bd67440-a266-45b6-9e96-1f32aa08a941' and lineup is null; -- A Very Nirvana New Year: Sludge Formation, Creep O-Negative
update public.events set lineup = array['Glitterfox', 'Camp Crush']::text[] where id = '937784ab-468c-4ec7-9eac-c4267af18939' and lineup is null; -- Glitterfox with Special Guests Camp Crush – New Year's Eve
update public.events set lineup = array['Garcia Birthday Band']::text[] where id = 'b1266440-c93d-4150-8fa0-e4a767b94021' and lineup is null; -- New Year's Eve with Garcia Birthday Band
update public.events set lineup = '{}'::text[] where id = 'b18e7b7e-1eff-4361-8c55-218e9ac3bdf7' and lineup is null; -- Curious Comedy NYE Extravaganza 2026!
update public.events set lineup = array['The Disco Biscuits']::text[] where id = 'b4134981-0a58-467a-9e77-f4588a3312bc' and lineup is null; -- The Disco Biscuits
update public.events set lineup = array['Jupiter Williams', 'Aléa Lorén & Co', 'Mind of Mizhavy']::text[] where id = 'cd12214c-ff2b-402e-a86a-d62b9575053b' and lineup is null; -- New Year's Eve Party at The Hoxton
update public.events set lineup = '{}'::text[] where id = 'cd604fe6-3b99-441d-92e9-f528e6f67e46' and lineup is null; -- The Countdown to 2027. Xport Rooftop Bar & Lounge
update public.events set lineup = array['The Macks', 'Ogre']::text[] where id = 'e0aee510-c6ac-4087-a204-734d8dc43e72' and lineup is null; -- The Macks
update public.events set lineup = array['Dirt Twins', 'The Fur Coats', 'Sad Horse', 'RLLRBLL']::text[] where id = 'e48d9afd-02b5-4474-80a5-09a184a75f03' and lineup is null; -- Dirt Twins + The Fur Coats + Sad Horse + RLLRBLL
update public.events set lineup = '{}'::text[] where id = 'eb68d026-3526-4e57-b5ce-7a9780ee6d4c' and lineup is null; -- Blade Rave
update public.events set lineup = '{}'::text[] where id = '2ef24b30-d32f-4670-99e4-3d3b260b444d' and lineup is null; -- PDX Rated
update public.events set lineup = array['DJ Anjali & The Incredible Kid']::text[] where id = '46bc3571-b75c-4c22-9ad9-d393558269d8' and lineup is null; -- DJ Anjali & The Incredible Kid Present: Tropitaal– A Desi-Latino Sound
update public.events set lineup = array['Gored', 'Swiggle Mandela', '2000Official', 'Frenzi']::text[] where id = '6f2f15af-f8a6-4b58-b292-0ffe302c5dc8' and lineup is null; -- Icebreaker
update public.events set lineup = array['Lane Amore', 'Action Roadster', 'Lucidity', 'Christmas in Wisconsin', 'SabuNari']::text[] where id = 'aec84059-3901-4d15-a8f0-48e7f4d17bdf' and lineup is null; -- Lane Amore Album Release Show
update public.events set lineup = '{}'::text[] where id = 'b624dc8e-c0d4-44e1-a62b-0b4f2e2b8eeb' and lineup is null; -- ComedySportz
update public.events set lineup = '{}'::text[] where id = '7fa64943-91b1-40b9-9c64-02e3f4d1c5be' and lineup is null; -- Curious Comedy Showdown
update public.events set lineup = array['DJ Andromeda']::text[] where id = 'fc54e12c-8a36-4569-81b9-1ec0c9d276df' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Jerry Joseph & The Jackmormons', 'Lordymama']::text[] where id = '2ceaa9b4-02ef-42c5-80f2-cac3e0cc524a' and lineup is null; -- Jerry Joseph & The Jackmormons with Lordymama
update public.events set lineup = array['The Disco Biscuits']::text[] where id = '94066c1e-eb00-4c6c-8e52-aba84d1b1cf8' and lineup is null; -- The Disco Biscuits
update public.events set lineup = array['Fake Dust', 'Level', 'Verdant Force', 'Zero Sanity']::text[] where id = 'a73e84cb-cf6f-494a-9f0f-3ca8a250e952' and lineup is null; -- Fake Dust, Level, Verdant Force, Zero Sanity
update public.events set lineup = array['Fixin To Die', 'Beast Parade', 'Heaper']::text[] where id = '7d7ce704-89af-4574-9ab0-8bccfdb0ad15' and lineup is null; -- Fixin To Die / Beast Parade / Heaper
update public.events set lineup = array['Brett''s House Party', 'DJ Wicked']::text[] where id = 'bf320ea9-9b04-4a6d-9472-91db3e33ebe2' and lineup is null; -- BRETT'S HOUSE PARTY (Disco Biscuits Afterparty) with DJ WICKED (9pm Do
update public.events set lineup = array['My Life in Black & White', 'Dry County Crooks']::text[] where id = 'e1750ecc-acce-4d1b-9779-67783bfa069e' and lineup is null; -- MY LIFE IN BLACK & WHITE + DRY COUNTY CROOKS CD Release Party and Advi
update public.events set lineup = '{}'::text[] where id = '41cc4a7f-de95-48a2-83eb-9fbdf4b19e68' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = '9bfb31c2-0b6e-4861-ab73-77b9acc1ca12' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = array['Under the Deku Tree', 'Bass Pancake']::text[] where id = '2a852e9d-e4dd-4606-a31e-91cdae39b955' and lineup is null; -- Under the Deku Tree, Bass Pancake
update public.events set lineup = '{}'::text[] where id = '30df669a-91f3-4813-9436-c107ebed8147' and lineup is null; -- Side Quest
update public.events set lineup = '{}'::text[] where id = 'aba657ac-d72e-4c31-a7ac-3d83a7988589' and lineup is null; -- Magic Luscious Spirit Sounds
update public.events set lineup = '{}'::text[] where id = 'da56c19e-a6c3-4dac-a6e1-25901572463e' and lineup is null; -- Motown On Mondays
update public.events set lineup = '{}'::text[] where id = '99a92d43-7378-458b-899a-1e9ce05a4a61' and lineup is null; -- Twilight Open Mic Night-Hosted by Jess Bushnell
update public.events set lineup = '{}'::text[] where id = 'bad2b4ee-57f1-41d6-8d2e-d9987e105329' and lineup is null; -- Bluegrass & Brews
update public.events set lineup = array['Countryside Ride']::text[] where id = '481ea2da-69b7-4256-bdab-69c51ba85622' and lineup is null; -- Two-Step Tuesday with Countryside Ride and Dance Lessons with Robbie
update public.events set lineup = array['DJ Lampshade']::text[] where id = '5c15ca2f-a8a6-42ef-b8f6-fce91cc32e90' and lineup is null; -- Symmetry
update public.events set lineup = '{}'::text[] where id = '645f1c89-4514-47c8-a34a-af3f23880728' and lineup is null; -- Open Court - Improv Jam
update public.events set lineup = array['Giallo', 'Dry Socket', 'World IHate', 'Culprit', 'Chopping Block']::text[] where id = '61fb3a7c-b94f-4ec0-b1d1-56f00abf2a0e' and lineup is null; -- Giallo, Dry Socket, World IHate, Culprit, Chopping Block
update public.events set lineup = array['Grrrizzly', 'Whisper Hiss', 'Piggy Bank', 'Splanx']::text[] where id = 'c96ad2c1-48e7-48ec-913b-752d0a498a9c' and lineup is null; -- Grrrizzly (Oly) + Whisper Hiss + Piggy Bank + Splanx
update public.events set lineup = '{}'::text[] where id = '86073be2-bbed-4602-afb8-38542aab253b' and lineup is null; -- Folk Night Out: The Indie Folk DJ Night
update public.events set lineup = array['Austeria', 'Veng', 'Riddimine']::text[] where id = '7209c84e-9283-42f5-85a9-c8cdfcfaa021' and lineup is null; -- Austeria: The Fields of Asphodel Tour
update public.events set lineup = '{}'::text[] where id = '9ab39e27-49f4-464e-a70f-d4941a661d8b' and lineup is null; -- LGBTQIA+ Improv Jam!
update public.events set lineup = '{}'::text[] where id = '266c1827-8b9e-4207-91e1-5e4eb10fb4b6' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = '77dc19d7-ce53-4916-b7ce-347afdaa98c5' and lineup is null; -- Ballet of Lights: Sleeping Beauty in a Sparkling Show
update public.events set lineup = '{}'::text[] where id = '898f90f6-e03b-463a-b92e-8184112fdb0c' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = array['Beth Stelling']::text[] where id = 'aa8006ba-a0b4-4b38-b54f-8a8383c778d2' and lineup is null; -- Special Event: Beth Stelling
update public.events set lineup = '{}'::text[] where id = 'b93df02e-25a4-46b0-ae68-9c6c9802458a' and lineup is null; -- The Gauntlet
update public.events set lineup = array['Anna von Hausswolff']::text[] where id = '36e0f3ac-6c26-4628-8f98-afcc984cf2db' and lineup is null; -- Anna von Hausswolff: Iconoclasts Tour
update public.events set lineup = '{}'::text[] where id = '861e7e0f-8a7f-4b99-ad69-c95ab1ddbc6d' and lineup is null; -- Motown On Mondays
update public.events set lineup = '{}'::text[] where id = 'bb782483-3086-44f9-910b-51ca894b8123' and lineup is null; -- Bluegrass & Brews
update public.events set lineup = array['Perennial']::text[] where id = 'dc6a502d-f8fa-40a8-a3ac-db743f082723' and lineup is null; -- Perennial
update public.events set lineup = array['Countryside Ride']::text[] where id = '5e58618e-7bef-4266-bc2d-29c703cd5cf4' and lineup is null; -- Two-Step Tuesday with Countryside Ride and Dance Lessons with Robbie
update public.events set lineup = array['DJ Lampshade']::text[] where id = 'd9783094-fe6e-4f75-a6dc-625c3cb10240' and lineup is null; -- Symmetry
update public.events set lineup = array['Grace Helbig', 'Mamrie Hart']::text[] where id = '56fcb358-83aa-4c0c-aac6-e35f7d776bb6' and lineup is null; -- Grace Helbig & Mamrie Hart Present "This Might Get Weird"
update public.events set lineup = array['Feral Kickz']::text[] where id = 'c3daafb1-215a-48ec-9864-fa61b4103902' and lineup is null; -- UnderRuneStuck #3
update public.events set lineup = array['Jeff Scheen']::text[] where id = 'e47d9462-5e8b-482b-86af-c1d8013c7c7c' and lineup is null; -- The Neon Room at Helium: Jeff Scheen
update public.events set lineup = array['William Surly & the Barroom Gospel', 'Keston Brouillette & the Pickled Hearts']::text[] where id = 'd2718ab7-c403-4bb3-acc6-b2474fd94325' and lineup is null; -- Whiskey Wednesday with William Surly & the Barroom Gospel and Keston B
update public.events set lineup = array['Popsmear']::text[] where id = 'e37f1822-f1f2-40b5-8ca2-17a39c89cfd9' and lineup is null; -- Popsmear
update public.events set lineup = '{}'::text[] where id = '10d6241c-84ec-4379-ab47-39e9a87366ef' and lineup is null; -- Open Court - Improv Jam
update public.events set lineup = array['Destroy All! Humans', 'Don''t Fear The End']::text[] where id = 'ea7105ab-949e-4551-be86-ba5ed79bc204' and lineup is null; -- Destroy All! Humans w/ Dont Fear The End + More
update public.events set lineup = array['DJ Andromeda']::text[] where id = '2e50cce9-8716-4cc6-98e6-aa6bd4cbd152' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Five For Fighting', 'Lace and Lee']::text[] where id = '5387a62d-2d23-4a71-ae14-9721c583d711' and lineup is null; -- Five For Fighting with String Quartet
update public.events set lineup = array['Cautious Driver', 'Bory', 'Big Top']::text[] where id = '56d9cdd3-fb9a-4c3c-83ec-a8eb8f19a520' and lineup is null; -- Cautious Driver, Bory, Big Top
update public.events set lineup = array['Sailor Set Sail', 'Floral Patterns', 'Dear Eleanor', 'Stresser', 'Dopamean']::text[] where id = 'f014110b-4742-4ae6-a26e-eee1a7d385e9' and lineup is null; -- Sailor Set Sail • Floral Patterns • Dear Eleanor • Stresser • Dopamean
update public.events set lineup = array['DJ Andromeda']::text[] where id = '3d0c8f5a-2cf2-43d8-92a3-aef1ec85124e' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Jacqueline Hyde', 'Laska']::text[] where id = '4b29c29b-3314-4385-905d-35e8a330ecdb' and lineup is null; -- Jacqueline Hyde (EP Release)
update public.events set lineup = array['Oregon Symphony', 'Marc-André Hamelin', 'Shiyeon Sung']::text[] where id = 'eb70b05d-d3bf-403e-8707-2e70b1cba5c3' and lineup is null; -- Shostakovich & Rachmaninoff
update public.events set lineup = array['Business of Misery', 'Futures', 'Sour', 'Sintillation']::text[] where id = '88aad96a-3ded-4e4b-bf82-87c282b05ac4' and lineup is null; -- Business of Misery, Futures, Sour, Sintillation
update public.events set lineup = array['Brad Williams']::text[] where id = 'aab8c1a6-6581-4785-b6e0-c7e26d34c5b7' and lineup is null; -- Brad Williams: The Big And Small Tour
update public.events set lineup = array['Flying Nimbus', 'Corliss', 'Rackashack', 'Serpents of Heresy', 'Cherry Dragon', 'Wired to Burn']::text[] where id = 'c87c3d02-efd4-4119-9502-b9a3c14e33a0' and lineup is null; -- Battle of the McMenamins Bands
update public.events set lineup = array['Beth Stelling']::text[] where id = 'cacbb961-a869-461d-ba13-4704e61af239' and lineup is null; -- Beth Stelling
update public.events set lineup = array['Sweat', 'Neighborhood Brats', 'Sneer Brute', 'Pauses']::text[] where id = 'fa43dc1f-0a78-4bf4-b738-220997ef6fce' and lineup is null; -- Sweat, Neighborhood Brats, Sneer Brute, Pauses
update public.events set lineup = '{}'::text[] where id = '4180c8d3-140c-4389-979c-34fd7565a9c0' and lineup is null; -- Curious Comedy Showdown
update public.events set lineup = array['DJ Andromeda']::text[] where id = 'e599918c-b577-4fde-9f60-de43c4ea1a1c' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Boys Keep Swinging', 'The Sliders']::text[] where id = '82b8d203-e667-4d98-a5e1-955905c37b07' and lineup is null; -- David Bowie's 80th Birthday Party
update public.events set lineup = array['Rose Gerber and The Lowtimers']::text[] where id = '92475ef2-e4fb-4fc6-b82b-104a2e374eb6' and lineup is null; -- Rose Gerber and The Lowtimers
update public.events set lineup = array['Slicker']::text[] where id = 'd784fc30-2763-4b22-a716-b856bd9fe73f' and lineup is null; -- Slicker
update public.events set lineup = array['ComedySportz']::text[] where id = '8795efe5-9d1a-4be5-a4a2-87fefa6662f5' and lineup is null; -- ComedySportz
update public.events set lineup = array['Apollo Four', 'The Von Dwells', 'Neptunes'' Chargers']::text[] where id = '116898e2-2c55-4e6b-875c-ee9e3cfe4dbc' and lineup is null; -- Surfmania
update public.events set lineup = array['King Ghidora', 'Veradas', 'Star Chamber']::text[] where id = 'ba4aad88-e6e3-4562-ac04-861a15d04644' and lineup is null; -- King Ghidora, Veradas, Star Chamber
update public.events set lineup = array['Beth Stelling']::text[] where id = 'cbbf1cfe-2fc6-4781-abea-ce608a8a8fd7' and lineup is null; -- Special Event: Beth Stelling
update public.events set lineup = array['Ve''ondre Mitchell', 'Benicio Bryant', 'The Blood Sisters']::text[] where id = 'f52e2aa9-3f1a-4487-b79e-50d88dd3229b' and lineup is null; -- Ve'ondre Mitchell, Benicio Bryant, The Blood Sisters
update public.events set lineup = '{}'::text[] where id = 'd1f042a6-74b5-422e-b580-d311842a3374' and lineup is null; -- Curious Comedy Showdown
update public.events set lineup = array['DJ Andromeda']::text[] where id = 'f3e44d07-cf21-436f-b50d-ab4d642c0d08' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Dogs in a Pile']::text[] where id = '5abfd101-2a67-4103-83f5-85861e9f2eac' and lineup is null; -- Dogs in a Pile
update public.events set lineup = array['Shannon McNally']::text[] where id = '63af3252-dcf6-4dc2-b448-472df43973d5' and lineup is null; -- Shannon McNally
update public.events set lineup = '{}'::text[] where id = 'b39ae7d5-ca0f-47d6-a70e-36043eca8784' and lineup is null; -- Lil' Lilith Fair
update public.events set lineup = array['Fernando Viciconte', 'Sarabeth Tucek']::text[] where id = 'bac8c863-a6b6-4913-84a8-28852f6a314a' and lineup is null; -- Fernando Viciconte – The Lucky House Album Release with Special Guest 
update public.events set lineup = array['Immersion']::text[] where id = 'aad43e56-0888-4be4-86a2-063afc5158da' and lineup is null; -- Immersion
update public.events set lineup = array['Oregon Symphony']::text[] where id = 'ebe3cb82-fadc-4813-a7b0-7afac384e27d' and lineup is null; -- Star Wars: A New Hope in Concert
update public.events set lineup = '{}'::text[] where id = 'a42e4d8a-00c2-4f0c-9c01-59b08be4d186' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = '79e6419c-ab6a-4064-9662-5a85104296a5' and lineup is null; -- Monthly Open Mic at the Off Beat
update public.events set lineup = '{}'::text[] where id = 'e1e0ce52-e6b5-49ef-9fb6-d907a0f2b464' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = array['Local News Legend', 'Mother''s Day Rogers', 'Metropolitan Area XGirlfriends']::text[] where id = 'daef7bd6-dc77-4387-9622-437ccf55b88e' and lineup is null; -- Local News Legend, Mother's Day Rogers, Metropolitan Area XGirlfriends
update public.events set lineup = array['True Widow']::text[] where id = '30c4e41b-583d-49ea-93c5-b0b2424f7cd8' and lineup is null; -- True Widow
update public.events set lineup = '{}'::text[] where id = 'd9206410-e68b-43ef-81e7-af35fb0aabca' and lineup is null; -- Side Quest
update public.events set lineup = array['Magic Luscious Spirit Sounds']::text[] where id = '7aebcaf3-607b-4dc5-bef3-6f963649524b' and lineup is null; -- Magic Luscious Spirit Sounds
update public.events set lineup = array['Alexander James']::text[] where id = '522d975b-ae22-497e-8fd6-31d25f72da8b' and lineup is null; -- AJ McLean Presents Alexander James: The Better Man Tour
update public.events set lineup = '{}'::text[] where id = '71c501e5-a4d6-404f-b6e3-fbf3a0b12213' and lineup is null; -- Motown On Mondays
update public.events set lineup = '{}'::text[] where id = '55e2c8ff-b330-42c9-aa38-234006ca71ad' and lineup is null; -- Square Dancing / KARAOKE @ 9:30
update public.events set lineup = '{}'::text[] where id = '74234439-662e-4a11-b954-488988f896ff' and lineup is null; -- Bluegrass & Brews
update public.events set lineup = array['45th Parallel Universe']::text[] where id = 'b5eb1a12-1644-4ff1-997c-3b4a48889a1b' and lineup is null; -- The Magic Of 7
update public.events set lineup = array['Marinero', 'Salmon Doza', 'Slipper']::text[] where id = '9535b22e-a108-4903-a72f-4acfe5e912a4' and lineup is null; -- Marinero (LA) + Salmon Doza + Slipper
update public.events set lineup = array['Dominique & The Diamonds', 'Satán Es Real']::text[] where id = '5c4bd593-dbe0-42c9-ab35-527266b262d4' and lineup is null; -- DOMINIQUE & THE DIAMONDS with Satán Es Real
update public.events set lineup = array['DJ Lampshade']::text[] where id = '97deb951-d0ae-4d07-84e9-2d585d11cfb0' and lineup is null; -- Symmetry
update public.events set lineup = array['Ballet Hispánico']::text[] where id = '92e8b5f8-8ad5-46d6-a4fc-5e9f939776bb' and lineup is null; -- Ballet Hispánico New York
update public.events set lineup = array['Black Flag']::text[] where id = 'e3971dd9-64b3-4bd6-b931-ee8246ff7a42' and lineup is null; -- Black Flag
update public.events set lineup = array['Swinging', 'Floating Room', 'j0wls']::text[] where id = 'fe77e864-f474-430f-945e-05709ecdfb5f' and lineup is null; -- Swinging + Floating Room + j0wls
update public.events set lineup = '{}'::text[] where id = '71a245fb-9a7f-46d7-a035-8386f510dee2' and lineup is null; -- Open Court - Improv Jam
update public.events set lineup = array['Tyler Boeh', 'David Tveite']::text[] where id = 'bb7e3f08-1527-4b4a-afbc-55d48700b9be' and lineup is null; -- Lake Oswego Comedy Night
update public.events set lineup = array['DJ Andromeda']::text[] where id = 'c0c5549d-d7f3-4daf-a01d-ae76daf72b22' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Satsang']::text[] where id = '136cc2e0-eb8d-402c-bed8-fce8b03470f2' and lineup is null; -- Satsang
update public.events set lineup = array['Bitten', 'OSHA Violations', 'Andrew Foran']::text[] where id = '68e2cc3a-ae16-4b0d-8d33-e1f19882f57e' and lineup is null; -- Bitten + OSHA Violations with Andrew Foran
update public.events set lineup = array['Ismael Loutfi']::text[] where id = 'd8548126-4e2f-464c-8c7a-2b4ffa148486' and lineup is null; -- Ismael Loutfi
update public.events set lineup = array['babyvanbeezly', 'itsmissjaxon']::text[] where id = 'adda6d53-47cb-4908-9b08-3eb64eb55647' and lineup is null; -- Club Slayyy: Slayyyter + Hyperpop Night
update public.events set lineup = array['Jenny Yang']::text[] where id = '9fcd0eef-25f1-499e-828a-5bc78d6c03f1' and lineup is null; -- Jenny Yang Stand Up
update public.events set lineup = '{}'::text[] where id = 'b739eb66-2028-424c-863a-3db131f793bf' and lineup is null; -- ComedySportz
update public.events set lineup = array['Life in the Ground', 'Riastrad', 'Cue the Sun']::text[] where id = 'ebebacc4-1aae-4dc0-9991-c5ef15f36598' and lineup is null; -- Life in the Ground • Riastrad • Cue the Sun
update public.events set lineup = '{}'::text[] where id = '717f96c9-8270-420e-a889-6ca02655a3e3' and lineup is null; -- Curious Comedy Showdown
update public.events set lineup = array['Kasaun Wilson']::text[] where id = '74e4f0f9-e089-435e-b521-500d94e1fbf0' and lineup is null; -- Kasaun Wilson
update public.events set lineup = array['DJ Andromeda']::text[] where id = '78626f55-3a00-419e-88cb-01a925f9b28e' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Tanael Joachim']::text[] where id = '3d64b225-22f9-4def-a1ee-0cb44572c80d' and lineup is null; -- Tanael Joachim
update public.events set lineup = array['The Builders and the Butchers', 'Times Infinity', 'Sang Bleu']::text[] where id = '5d473678-f21f-443e-9a41-6ca86d433fdc' and lineup is null; -- The Builders and the Butchers - 20th Anniversary of Debut Album
update public.events set lineup = array['Love Gigantic', 'B Movement']::text[] where id = 'bed613a0-6910-484c-aa95-32ae076c8a71' and lineup is null; -- Dark Side - A Piece for Assorted Lunatics
update public.events set lineup = array['Mustard Plug', 'The Planet Smashers', 'The Venomous Pinks']::text[] where id = '0c6954e2-ac43-4125-a388-e0b3a52bb9e2' and lineup is null; -- Mustard Plug with The Planet Smashers & The Venomous Pinks
update public.events set lineup = '{}'::text[] where id = '4e7c06e4-3ccc-4df6-a9cb-d16b1938fda6' and lineup is null; -- The TRL Party: The Ultimate 2000s Throwback Party
update public.events set lineup = array['Tim Taylor Band']::text[] where id = '6f489a2e-af1e-4b8b-a164-d33ceba2f3f8' and lineup is null; -- Tim Taylor Band
update public.events set lineup = '{}'::text[] where id = 'c18a9da3-cf38-4293-8af1-f0c09bd1fdfd' and lineup is null; -- Spill the Tea: Improv Based on Personal True Stories
update public.events set lineup = array['Thee Cormans', 'Guantanamo Baywatch', 'observers', 'Sloppy Kisses', 'Dark/Light', 'Rickets', 'Queens of Punk', 'Noxeema', 'Dj Truhn Juice']::text[] where id = '02358f8b-19c0-42ca-a6e0-a56d498b9013' and lineup is null; -- Thee Cormans, Guantanamo Baywatch, observers, Sloppy Kisses, Dark/Ligh
update public.events set lineup = array['Mitch Whitaker Band']::text[] where id = '5fe858a8-8672-4789-a754-9cf4ffd231b7' and lineup is null; -- Mitch Whitaker Band
update public.events set lineup = array['Macey Isaacs', 'Sam Skolnik']::text[] where id = '3bf10d50-a82b-4e95-8d1a-9be7aca877fc' and lineup is null; -- Macey Isaacs
update public.events set lineup = '{}'::text[] where id = '5a29be61-27d4-4b77-b2c9-20f318d669fd' and lineup is null; -- ComedySportz
update public.events set lineup = array['Elvin Bishop & His Raisin'' Hell Revue']::text[] where id = '06592960-479b-46d0-a673-73b0b103c3a5' and lineup is null; -- Elvin Bishop & His Raisin' Hell Revue
update public.events set lineup = array['DJ Andromeda']::text[] where id = '50142023-c894-4956-8177-aad3813b56f3' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Oregon Symphony']::text[] where id = '9c787e36-5ebc-4837-a27f-9ee3ccc91620' and lineup is null; -- Star Wars: A New Hope in Concert
update public.events set lineup = array['Xray Xeroxx', 'Muscle Cats', 'The Stress Balls', 'Girl Drink Drunks']::text[] where id = '2eec000d-db82-4b31-a68d-b0f066a24f2a' and lineup is null; -- Xray Xeroxx (LA) + Muscle Cats + The Stress Balls (Boston) + Girl Drin
update public.events set lineup = array['Garcia Birthday Band']::text[] where id = '53f9085f-b52c-430a-84ef-f477c19f1479' and lineup is null; -- Garcia Birthday Band
update public.events set lineup = array['Jujuba']::text[] where id = 'cfb1293a-ed8c-4639-b202-185cb7364593' and lineup is null; -- Jujuba
update public.events set lineup = '{}'::text[] where id = 'db9a18a3-2063-4bc2-9758-7f89f18aa1a5' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = array['Jon Bryant']::text[] where id = '9b555675-d9e3-44fc-8833-0272beb7dfa6' and lineup is null; -- Jon Bryant
update public.events set lineup = array['Nani Vazana']::text[] where id = 'd4864bc8-ff2e-46e9-93eb-7857ad100177' and lineup is null; -- Nani Vazana
update public.events set lineup = '{}'::text[] where id = 'c396b21e-6466-4764-a3d8-69266ca266af' and lineup is null; -- The Gauntlet
update public.events set lineup = array['Fifteen', 'All Girl Summer Fun Band', 'Divers']::text[] where id = '89317eca-e87b-4365-9114-30a1c70d1011' and lineup is null; -- Fifteen, All Girl Summer Fun Band, Divers (Benefit Show)
update public.events set lineup = '{}'::text[] where id = '96a12b6c-9a23-43a8-8668-95e6aaf6ab51' and lineup is null; -- Motown On Mondays
update public.events set lineup = array['Miko Marks']::text[] where id = 'cf9e6109-48e5-4998-a32f-70a3a1697e0d' and lineup is null; -- Miko Marks: Hell or High Water Tour
update public.events set lineup = '{}'::text[] where id = '51546bdf-0718-4b53-9596-c7593abee343' and lineup is null; -- Bluegrass & Brews
update public.events set lineup = array['Girl of Glass', 'Azshara', 'Surfaced']::text[] where id = 'e0e0589e-6ce3-4b82-bedd-12002cb5529d' and lineup is null; -- Girl of Glass, Azshara, Surfaced & guests @ HLR
update public.events set lineup = array['Itzhak Perlman', 'Rohan De Silva']::text[] where id = '2f2437cc-084d-4d51-ae0b-b7e7131dbfcf' and lineup is null; -- An Evening with Itzhak Perlman
update public.events set lineup = array['TesseracT', 'Entheos', 'Sunborn']::text[] where id = '47ac7324-2ef7-4f88-856d-0bea9bd67b40' and lineup is null; -- TesseracT
update public.events set lineup = array['DJ Lampshade']::text[] where id = 'f16b2883-b8cc-4402-8e3c-3049d375aa17' and lineup is null; -- Symmetry
update public.events set lineup = array['Morgan Garrett']::text[] where id = '44f371d9-6b06-44bd-a5f8-881e9f874d34' and lineup is null; -- Virtua x B.U.G. Full Venue Activation Featuring Morgan Garrett
update public.events set lineup = array['Jeff Arcuri']::text[] where id = '8894a017-e6f3-4d32-bfd5-78f8dd774681' and lineup is null; -- Jeff Arcuri: The Road Trip Tour
update public.events set lineup = '{}'::text[] where id = '6a802e13-a4be-45ea-93e5-0b657ebabbe1' and lineup is null; -- Open Court - Improv Jam
update public.events set lineup = array['Empty Shell Casing', 'Since My Beloved', 'Guilt', 'Tolls', 'Sacrament']::text[] where id = '40938765-d67b-4311-a8a5-8da061de2dcd' and lineup is null; -- Empty Shell Casing, Since My Beloved, Guilt, + Guests @ The High Limit
update public.events set lineup = array['Madds Buckley']::text[] where id = '7689896b-081e-4a04-b02a-129474b9e0ea' and lineup is null; -- Madds Buckley 2026/2027 North American Tour
update public.events set lineup = '{}'::text[] where id = '85fd76ec-99fc-4fa2-afd9-c27453f3e514' and lineup is null; -- Sea Shanty Sing Along
update public.events set lineup = array['DJ Andromeda']::text[] where id = 'e6b0478d-29cc-4687-8029-d66843c674e0' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Zach Seabaugh']::text[] where id = 'c7417f65-73cb-444b-877e-0e2d342ea65a' and lineup is null; -- Zach Seabaugh
update public.events set lineup = array['ComedySportz']::text[] where id = 'ec2eef32-8f00-4923-8367-dee4895845fb' and lineup is null; -- ComedySportz
update public.events set lineup = array['Reg Thomas']::text[] where id = '1adf8000-66d5-4995-80f3-247db1e5d442' and lineup is null; -- The Neon Room: Reg Thomas
update public.events set lineup = array['Shelley McLendon', 'Jed Arkley', 'Nicholas Kessler', 'Tony Marcellino']::text[] where id = '45c430f2-5964-4aee-99e7-a4245b1d20b1' and lineup is null; -- The Siren Theater Improv Giants
update public.events set lineup = array['ORGANically Dead']::text[] where id = '078913c1-b4c8-49c5-bc0f-e45e83b596c1' and lineup is null; -- ORGANically Dead: Dead at the Eagle
update public.events set lineup = array['Dina Martina']::text[] where id = '4b5b9b3a-5a3b-42eb-a8cb-e4923beb0450' and lineup is null; -- The Comparable Dina Martina
update public.events set lineup = array['SuperWave']::text[] where id = '0ff15e08-a86e-416e-87c0-ccf0a66a6a11' and lineup is null; -- SuperWave
update public.events set lineup = array['EFFIN']::text[] where id = 'd73b89a0-015e-43d8-92d6-16fdc97625c0' and lineup is null; -- EFFIN - Heartbeats Tour
update public.events set lineup = array['ComedySportz']::text[] where id = '306940d1-265b-480c-b7f7-19a9a2a84b5d' and lineup is null; -- ComedySportz
update public.events set lineup = array['Oregon Symphony']::text[] where id = '8c193454-05d1-42de-937c-927d470dcf67' and lineup is null; -- Enigma Variations
update public.events set lineup = array['Reg Thomas']::text[] where id = 'd3778eb9-de6f-4a82-87ce-69b1e7aaf3bf' and lineup is null; -- The Neon Room: Reg Thomas
update public.events set lineup = array['Cytrus', 'Reb and The Good News']::text[] where id = '093119f1-66c5-436d-b8c8-b0fc83f628c5' and lineup is null; -- Cytrus
update public.events set lineup = array['Alien Ant Farm', 'Moon Fever', 'Visitor Coach']::text[] where id = '3ffdc784-d058-4d0d-853d-b8b25b8e1f9e' and lineup is null; -- Alien Ant Farm
update public.events set lineup = array['Lincoln Durham', 'The Woodbrains']::text[] where id = '576b5b5b-3524-461a-8a97-5c19f9d42878' and lineup is null; -- Lincoln Durham Album Release with The Woodbrains
update public.events set lineup = array['Dreckig', 'Black Shelton & The American Dream', 'Dwelling Unit', 'Mr Boy', 'Mini Blinds']::text[] where id = '6905242d-3248-4087-a08e-42839933dc32' and lineup is null; -- Dreckig + Black Shelton & The American Dream + Dwelling Unit + Mr Boy 
update public.events set lineup = array['Bad Suns']::text[] where id = 'c14f5178-fdd9-448e-889c-d8cc7d76e69d' and lineup is null; -- Bad Suns - Disappear Here: A Ten Year Celebration
update public.events set lineup = array['Deanna Ortiz']::text[] where id = 'c2846e3f-93c4-4813-9c48-f7a3773c1b62' and lineup is null; -- Deanna Ortiz: Funny Slut
update public.events set lineup = array['Bonnie "Prince" Billy', 'Tiny Vipers']::text[] where id = 'ee5373e8-247d-4ff5-81b7-67c4db36a0f3' and lineup is null; -- Bonnie "Prince" Billy (Night 1)
update public.events set lineup = array['Riordan', 'Scarlett O''Malley']::text[] where id = '25bb6053-2c33-4dae-b48f-b39c11415374' and lineup is null; -- Riordan Presents "Remapped" Portland
update public.events set lineup = array['Oregon Symphony']::text[] where id = '3c6b4d6a-2db4-4784-8388-ecd959b49cc3' and lineup is null; -- Enigma Variations
update public.events set lineup = '{}'::text[] where id = '7a736ef2-2726-495f-9f68-34be18b5418b' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = array['Reg Thomas']::text[] where id = '40e306fd-0687-4cfd-ab76-cfaae28be1ac' and lineup is null; -- The Neon Room: Reg Thomas
update public.events set lineup = '{}'::text[] where id = '8888c011-a1aa-4e8f-909c-e8b81b68dd33' and lineup is null; -- The Gauntlet - BIPOC Edition
update public.events set lineup = array['Lotus', 'Michael Wilbur']::text[] where id = '42244e66-bfe2-48ab-bd41-f48df62fe4f0' and lineup is null; -- Lotus
update public.events set lineup = array['Bonnie "Prince" Billy', 'Tiny Vipers']::text[] where id = '88e5b59a-2426-413b-93ac-78de2908bbc0' and lineup is null; -- Bonnie "Prince" Billy (Night 2)
update public.events set lineup = array['Gracie Abrams']::text[] where id = 'a2542295-a7da-46af-896b-bdeb0354f7e3' and lineup is null; -- Gracie Abrams: The Look at My Life Tour presented by Capital One
update public.events set lineup = array['Magic Luscious Spirit Sounds']::text[] where id = 'ec54149a-d2f1-41e8-bee3-5c48011d5722' and lineup is null; -- Magic Luscious Spirit Sounds
update public.events set lineup = '{}'::text[] where id = '2a6456cb-1dfe-4c0f-b766-4126d95db419' and lineup is null; -- Motown On Mondays
update public.events set lineup = '{}'::text[] where id = 'bd060834-fd0c-41d3-a846-4388fd6ef611' and lineup is null; -- Bluegrass & Brews
update public.events set lineup = array['DJ Lampshade']::text[] where id = 'fcc59971-44ac-4e87-a406-a2a36a501e1b' and lineup is null; -- Symmetry
update public.events set lineup = array['Elephant Stone', 'Sun Atoms']::text[] where id = '53b18874-1ef5-4612-9026-a1548238dffb' and lineup is null; -- Elephant Stone
update public.events set lineup = array['Rare Americans', 'Naethan Apollo']::text[] where id = '676fac99-e1fb-4af8-affb-79b8cd35edc5' and lineup is null; -- Rare Americans – Welcome to Crooked City Tour
update public.events set lineup = array['Andy Falco', 'Travis Book']::text[] where id = '7375f047-be12-439b-ad38-0012da546f1e' and lineup is null; -- Falco & Book Play Jerry Garcia
update public.events set lineup = '{}'::text[] where id = 'd56aaa6b-3fdb-4ae6-9d9a-ddf07ab847a3' and lineup is null; -- Open Court - Improv Jam
update public.events set lineup = array['Oregon Symphony']::text[] where id = '2f7750ac-9182-4db8-b83b-3b4217db0ab4' and lineup is null; -- The Music of Studio Ghibli
update public.events set lineup = array['Smith & Myers', 'Brian Dunne']::text[] where id = '667bdb5c-f117-496f-b3c6-44463e9c23b0' and lineup is null; -- Smith & Myers
update public.events set lineup = array['DJ Andromeda']::text[] where id = 'c0119c31-bd0b-4a7d-b7bc-e38a4063d090' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Brandy Clark', 'The Carlile Family Band']::text[] where id = '48d4500e-a88a-47e1-96de-ff0ebeb38b80' and lineup is null; -- Brandy Clark: Take Flight World Tour
update public.events set lineup = array['Pratt & Moody', 'Cold Diamond & Mink']::text[] where id = '67826855-5190-462f-935e-2185d6e83488' and lineup is null; -- Pratt & Moody - 2027 Tour
update public.events set lineup = array['Romare']::text[] where id = 'a16a7270-ff76-4dc2-af33-ddf3cfec02a4' and lineup is null; -- Romare (Live)
update public.events set lineup = array['Michael Shannon', 'Jason Narducy']::text[] where id = '3efd7f5f-b057-48d5-85ad-43cf8db4b63f' and lineup is null; -- Michael Shannon & Jason Narducy and Friends play R.E.M.'s Document
update public.events set lineup = array['ComedySportz']::text[] where id = 'd5ee72d0-2367-4a65-b480-8b7758428bc3' and lineup is null; -- ComedySportz
update public.events set lineup = array['DJ Andromeda']::text[] where id = '3623023c-f414-4fb6-9a3f-cffd5c57560e' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Sister Wife', 'Doom Scroll', 'Orange Vanilla']::text[] where id = 'd43256a3-dc75-48b3-81ee-d50431eae29d' and lineup is null; -- Sister Wife Swan Song
update public.events set lineup = array['Fungal Abyss', 'World Three', 'Cue the Sun']::text[] where id = '1bd82cfb-b5ea-4707-9753-eae079527f85' and lineup is null; -- Fungal Abyss (Seattle) + World Three + Cue the Sun
update public.events set lineup = array['Keola Beamer', 'Henry Kapono', 'Moanalani Beamer']::text[] where id = '863df9d9-451e-4936-82a4-25d1aaeb3cfe' and lineup is null; -- Legends: Keola Beamer & Henry Kapono, with Moanalani Beamer, hula
update public.events set lineup = array['Whitey Morgan and the 78s']::text[] where id = 'eeec7383-a3fd-4273-8027-dbf58026bc80' and lineup is null; -- Whitey Morgan and the 78s
update public.events set lineup = array['Bloqueador Solar', 'Palmas del Sol', 'Collar de Lunas']::text[] where id = 'fb86ce0b-24c0-4ada-bef9-5b7d5626cbd8' and lineup is null; -- Bloqueador Solar (Album Release) + Palmas del Sol + Collar de Lunas
update public.events set lineup = array['Tylor and the Train Robbers']::text[] where id = '1af8b51d-11e6-4e94-8d98-666ed75c4d99' and lineup is null; -- Tylor and the Train Robbers
update public.events set lineup = array['Peter Bradley Adams']::text[] where id = 'd5d8016f-190d-4cbd-8517-5e30fe6763cb' and lineup is null; -- Peter Bradley Adams
update public.events set lineup = array['Purity Ring']::text[] where id = 'ef48acc8-2bc1-4a13-aeba-f89f0278cd65' and lineup is null; -- Purity Ring (DJ Set)
update public.events set lineup = array['Michael Shannon', 'Jason Narducy']::text[] where id = '58607900-9461-4ec6-afe5-5d070c3e234d' and lineup is null; -- Michael Shannon & Jason Narducy and Friends play R.E.M.'s Document
update public.events set lineup = array['ComedySportz']::text[] where id = '7326004a-0073-4375-b034-4b701d56a345' and lineup is null; -- ComedySportz
update public.events set lineup = '{}'::text[] where id = '90337e14-a9b5-4efe-97e4-080eb16a8edb' and lineup is null; -- 2027 Oregon Lunar New Year Celebration
update public.events set lineup = array['DJ Andromeda']::text[] where id = 'c27769c5-edd0-481e-8d0f-4cd3a3d6c8ed' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Oregon Symphony', 'Daniel Berryman', 'Emily Drennan', 'Paul Loren']::text[] where id = 'ce47ac2b-8b35-46f6-bc44-a4edd5f7ab4b' and lineup is null; -- Legends: The Paul Simon Songbook
update public.events set lineup = array['44phantom']::text[] where id = 'd7282aac-89d8-4804-bf44-0d0949a2ce50' and lineup is null; -- 44phantom
update public.events set lineup = array['ComedySportz']::text[] where id = '3939ab32-692d-436e-a73b-d611151da99d' and lineup is null; -- ComedySportz
update public.events set lineup = '{}'::text[] where id = 'ac9f715e-bfb6-4964-af5e-d789cf27668f' and lineup is null; -- Mosaic Complex - Improv Comedy
update public.events set lineup = array['Crawlers']::text[] where id = 'b3e6fcea-3132-4253-b4ea-927177b3181d' and lineup is null; -- Crawlers
update public.events set lineup = array['DJ Andromeda']::text[] where id = '2b44979e-d3ec-468d-a03c-d2da4709d192' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['All Out', 'Not Here', 'Proleterror', 'Scontro']::text[] where id = '3cbca7eb-90cf-415c-828c-be2526e49b64' and lineup is null; -- All Out / Not Here Record Release
update public.events set lineup = array['Merkules']::text[] where id = '9fb40cff-8d3a-4a61-b5bc-751a4060c8cf' and lineup is null; -- Merkules
update public.events set lineup = array['Taper''s Choice']::text[] where id = '0c1d6edd-79d2-4350-8772-2dc66f94de37' and lineup is null; -- Taper's Choice
update public.events set lineup = array['Mark Mackay']::text[] where id = '1c53472c-7519-4b05-b46e-d7a60d3d7956' and lineup is null; -- Mark Mackay
update public.events set lineup = array['Fruited Planes', 'Moon Debris', 'Crime Time']::text[] where id = '173e3ce8-b627-4721-af03-b711838b0d8b' and lineup is null; -- Fruited Planes • Moon Debris • Crime Time
update public.events set lineup = array['Orchestra Nova Northwest']::text[] where id = 'beab4eac-02a3-49f6-bf06-579df34f2b27' and lineup is null; -- Orchestra Nova Northwest's The Spectacular: Rick Steves' Europe: A Sym
update public.events set lineup = array['ComedySportz']::text[] where id = 'd8096c00-3da4-4937-ba55-dd9e247104cd' and lineup is null; -- ComedySportz
update public.events set lineup = array['DJ Andromeda']::text[] where id = '9d4c090e-9a2c-49a0-b198-1a14dc7647bf' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Oregon Symphony', 'Emanuel Ax', 'David Danzmayr']::text[] where id = 'd8461f1f-0de2-40ba-a84c-2252849e88f6' and lineup is null; -- Emanuel Ax Plays Beethoven
update public.events set lineup = array['Super Diamond']::text[] where id = '07afe586-0487-4501-b332-47f31d284acf' and lineup is null; -- Super Diamond - The Neil Diamond Tribute
update public.events set lineup = array['Brian Posehn']::text[] where id = '2002f89b-9fda-4182-91a5-56421187ba5b' and lineup is null; -- Brian Posehn
update public.events set lineup = array['John Roseboro']::text[] where id = '71b7e035-027a-42d0-a80c-fab0aefe9638' and lineup is null; -- John Roseboro
update public.events set lineup = array['Pigs on the Wing']::text[] where id = '7258c773-bad5-4b95-a82a-c34a4a1a4001' and lineup is null; -- Pigs on the Wing: Beyond Pompeii
update public.events set lineup = array['Death Parade', 'Muñeca', 'Ogre']::text[] where id = 'bb58e3ac-c910-466b-8663-1b4325de2e26' and lineup is null; -- Death Parade, Muñeca, & Ogre @ High Limit Room
update public.events set lineup = array['Western Standard Time', 'Erin Wallace', 'Leah Farmer', 'The Cascadians', 'Weekend Kids', 'Impact Sound!']::text[] where id = '190a5e8d-e7ac-4480-bcd1-6a5875615b19' and lineup is null; -- WESTERN STANDARD TIME (Ska Orchestra) with The Cascadians & Weekend Ki
update public.events set lineup = array['Ghengar', 'Calcium', 'Usaybflow', 'Dizze', 'NoFace']::text[] where id = '45b9cf85-11cd-4d01-8bd8-4653310412bd' and lineup is null; -- GHENGAR: REBIRTH TOUR
update public.events set lineup = array['Youth Fountain', 'Tyler Zanon', 'Relate']::text[] where id = 'aaf0eef4-3c1b-44ab-934d-a07c4be02fff' and lineup is null; -- Youth Fountain
update public.events set lineup = array['Oregon Symphony', 'Emanuel Ax', 'David Danzmayr']::text[] where id = '08e1b319-ef03-48d1-904e-f51c877f8c97' and lineup is null; -- Emanuel Ax Plays Beethoven
update public.events set lineup = '{}'::text[] where id = '6991d4a7-f219-4a1b-b37e-84c3e28f82e8' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = array['Ballet of Lights']::text[] where id = 'f4437035-3a14-4c0b-b94c-d384842804bd' and lineup is null; -- Ballet of Lights: Sleeping Beauty in a Sparkling Show
update public.events set lineup = array['Aaron Chen']::text[] where id = 'e5f66b71-31f9-4d9f-afcd-c32f1417bb21' and lineup is null; -- Aaron Chen
update public.events set lineup = array['DJ Andromeda']::text[] where id = '4702034c-45df-4511-ad46-d6b93f56b294' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = '{}'::text[] where id = '86996f86-a002-45a6-86fd-ebf7259de31a' and lineup is null; -- The Gauntlet - BIPOC Edition
update public.events set lineup = '{}'::text[] where id = 'e9bfef0b-aeb7-4822-a22c-ad8c466b6c47' and lineup is null; -- My Funny Valentine!
update public.events set lineup = array['Los Lobos']::text[] where id = 'c6b986c7-3dd8-463c-9a1e-d1ab4e18db8e' and lineup is null; -- Los Lobos
update public.events set lineup = array['Greylan James']::text[] where id = '1c09586d-6486-4146-8012-b69e9d433fb0' and lineup is null; -- Greylan James
update public.events set lineup = '{}'::text[] where id = '685b1339-ceea-4953-a468-0b3fdc9a0d1d' and lineup is null; -- 2000's Rave
update public.events set lineup = array['Frankie Quiñones']::text[] where id = '0e3a876a-8284-4851-be29-0da34a95ac04' and lineup is null; -- Frankie Quiñones - Good Vibes Only Tour
update public.events set lineup = array['ComedySportz']::text[] where id = '51009e9e-0027-41e0-a9d5-3580fb16fc9a' and lineup is null; -- ComedySportz
update public.events set lineup = array['Oregon Symphony', 'Jun Märkl', 'Karen Gomyo']::text[] where id = '26a03f8f-450f-40a8-a68b-86f42dfead37' and lineup is null; -- Tchaikovsky's Romeo & Juliet
update public.events set lineup = '{}'::text[] where id = '3bd1f66a-1edd-4554-90d1-1cf0e72ff882' and lineup is null; -- My Funny Valentine!
update public.events set lineup = '{}'::text[] where id = '55ad2cdf-0a49-472a-9e6e-efbc9a3d5289' and lineup is null; -- The Gauntlet - BIPOC Edition
update public.events set lineup = array['DJ Andromeda']::text[] where id = 'b2c746fd-7e05-4d69-9da6-ef5696f9b4a1' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Oregon Symphony', 'Jun Märkl', 'Karen Gomyo']::text[] where id = 'ca745fe3-4c45-4459-be61-389aeeb10961' and lineup is null; -- Romance & Devotion with the Oregon Symphony
update public.events set lineup = array['Oregon Ballet Theatre']::text[] where id = '2048a903-2175-44c7-9a32-d1916b552c37' and lineup is null; -- ALICE (in wonderland)
update public.events set lineup = array['John Davis & the Cicadas', 'Luminous Things']::text[] where id = '2163638b-a5fe-4304-b6f2-f06cb02deb97' and lineup is null; -- John Davis & the Cicadas, Luminous Things
update public.events set lineup = array['Oregon Ballet Theatre']::text[] where id = '39a4681b-47a3-48c5-8508-4eaefd0368ed' and lineup is null; -- We're All Mad Here (Alice in Wonderland)
update public.events set lineup = array['Los Lobos']::text[] where id = '49e2fe86-9c14-4fac-904a-4978616acd51' and lineup is null; -- Los Lobos
update public.events set lineup = '{}'::text[] where id = 'c4169e5b-5d24-432f-995a-62913625dbfc' and lineup is null; -- 2000s Cupid's Ball
update public.events set lineup = array['Jacques Greene']::text[] where id = '529773f0-15c1-4077-b4eb-8b03224eff2d' and lineup is null; -- Spend The Night Presents: Jacques Greene
update public.events set lineup = array['UnPause']::text[] where id = 'b0c6f723-c145-4cf5-8ba6-c9d8047f4c37' and lineup is null; -- UnPause
update public.events set lineup = array['Oregon Ballet Theatre']::text[] where id = '13c8e399-0822-43a3-b3ae-d09ef8159fdc' and lineup is null; -- We're All Mad Here (Alice in Wonderland)
update public.events set lineup = array['Oregon Symphony', 'Jun Märkl', 'Karen Gomyo']::text[] where id = '22e76aaa-f8df-4305-a5a8-6336faa1290b' and lineup is null; -- Romance & Devotion with the Oregon Symphony
update public.events set lineup = array['Oregon Symphony', 'Jun Märkl', 'Karen Gomyo']::text[] where id = '6a1a6b7b-4498-4db3-b705-84c41d5356a1' and lineup is null; -- Tchaikovsky's Romeo & Juliet
update public.events set lineup = '{}'::text[] where id = '5ecd8d42-f169-48e1-97fb-82a72259df6c' and lineup is null; -- LGBTQIA+ Improv Jam!
update public.events set lineup = array['Babytron']::text[] where id = '396b43f7-82d1-4c64-a3ed-d0fdf2ba6d5c' and lineup is null; -- Babytron – The IV Tour
update public.events set lineup = array['Taken by the Sky']::text[] where id = '74b1fb39-a999-48e3-9df4-d04bc4dc3eab' and lineup is null; -- Taken by the Sky – Fleetwood Mac Tribute: Rumours 50th Anniversary
update public.events set lineup = array['Parmalee', 'Belles']::text[] where id = '772e6a6d-f28b-4270-931b-2959cdbe76f6' and lineup is null; -- Parmalee & Belles - Hot Country Nights w/ 99.5 The Wolf
update public.events set lineup = array['Iron Prophecy', 'Simba Puma and the Roaring Lions', 'Trinity Sound']::text[] where id = 'ccce7ba1-13e3-45d4-9409-bcf181b30f40' and lineup is null; -- Iron Prophecy - Bob Marley B-Day Bash
update public.events set lineup = array['The Sheepdogs']::text[] where id = 'ec4c0174-4397-4687-955a-abee127f7c9f' and lineup is null; -- The Sheepdogs - Out All Night Tour
update public.events set lineup = array['Oregon Symphony', 'Jeff Tyzik', 'Daniel Berryman', 'Emily Drennan', 'Paul Loren']::text[] where id = 'e24f9e50-9d35-485b-b15c-bf44238ac2da' and lineup is null; -- Legends: The Paul Simon Songbook
update public.events set lineup = '{}'::text[] where id = 'cc15e546-86e7-495f-8913-7cff49e32d9a' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = '97187fb0-cafe-4229-86f4-ffaa26fbfaf8' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = array['Riley!', 'Super Sometimes', 'Leisure Hour', 'Shoreline']::text[] where id = 'f06e2a6b-fc4e-401b-83e6-291216893f6e' and lineup is null; -- Riley! LIVE at The High Limit Room
update public.events set lineup = array['Ben Mandelker', 'Ronnie Karam']::text[] where id = 'e7ce3a8e-1b0d-4038-ae02-88bfa80b0ddc' and lineup is null; -- Watch What Crappens: In The Mix Tour
update public.events set lineup = '{}'::text[] where id = '047a4c97-07c9-44d6-9c06-e090a77b53b6' and lineup is null; -- Side Quest
update public.events set lineup = '{}'::text[] where id = 'bedefe77-ac2e-4bc0-b06c-825f1ef97a8d' and lineup is null; -- Motown On Mondays
update public.events set lineup = '{}'::text[] where id = '348a3737-3cd9-4bb0-a49f-63f18a705795' and lineup is null; -- Bluegrass & Brews
update public.events set lineup = array['Wolves In The Throne Room', 'Stygian Bough', 'Spirit Possession']::text[] where id = 'd131dc71-c91c-4c1e-a62d-56cdfd153c9f' and lineup is null; -- Wolves In The Throne Room
update public.events set lineup = array['DJ Lampshade']::text[] where id = '595838a1-5420-4c4e-8094-82f0b9fdb154' and lineup is null; -- Symmetry
update public.events set lineup = array['Richard Thompson', 'Clayton Linthicum', 'Quinn Bachand']::text[] where id = '82e1ddf7-816a-4f1d-b5a3-1a6f47041056' and lineup is null; -- Richard Thompson & Band
update public.events set lineup = array['Jess Williamson', 'Andrew Sa']::text[] where id = '89fb31d9-fffc-4a8d-89e9-24dabb2d0ad4' and lineup is null; -- Jess Williamson
update public.events set lineup = array['Where''s West?']::text[] where id = 'ab4a7277-f2f9-43dd-add8-e18616e3edfd' and lineup is null; -- Where's West?
update public.events set lineup = '{}'::text[] where id = 'fbd55546-da4d-43ed-9081-61b7df713200' and lineup is null; -- Open Court - Improv Jam
update public.events set lineup = array['Home Front', 'Long Knife', 'Defiance', 'Baby Killer']::text[] where id = '81783f41-fce0-4983-a28f-ba6fc723f442' and lineup is null; -- Home Front, Long Knife, Defiance, Baby Killer
update public.events set lineup = array['DJ Andromeda']::text[] where id = '35128dfe-4f14-4a63-a3dc-695b2be958d6' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Mariee Siou']::text[] where id = '98055616-bcc9-4a90-acc3-03f997a6e76e' and lineup is null; -- Mariee Siou
update public.events set lineup = array['Abbie Gamboa']::text[] where id = '2e3beac5-b44c-40d7-bb57-dd1cb641fd57' and lineup is null; -- Abbie Gamboa: Have You Ever Looked Around Tour
update public.events set lineup = array['ComedySportz']::text[] where id = '3f5a22a7-d83b-4863-bb98-e79424b2e4cb' and lineup is null; -- ComedySportz
update public.events set lineup = array['Lane Moore']::text[] where id = '49005d35-af21-4fb1-ab02-f081f8465ba2' and lineup is null; -- Tinder Live with Lane Moore: Valentine's Day Special
update public.events set lineup = '{}'::text[] where id = 'b0e5b659-1172-4564-8d29-3986e96939c5' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = array['Colin Mochrie', 'Stacey Hallal']::text[] where id = '50818799-bf23-4471-8c45-8de859575cde' and lineup is null; -- A Colin Mochrie Valentine's Day (at the Aladdin Theater)
update public.events set lineup = array['Colin Mochrie', 'Stacey Hallal']::text[] where id = 'c775b3ce-0950-4bdb-a7f4-77a95d2953fc' and lineup is null; -- Colin Mochrie & Friends Valentine's Day Show
update public.events set lineup = '{}'::text[] where id = 'fe89da81-c2f9-4125-b554-7495cf97747d' and lineup is null; -- The Gauntlet
update public.events set lineup = array['Magic Luscious Spirit Sounds']::text[] where id = '6a65fe01-52c3-4cbb-bcfb-874f6776653a' and lineup is null; -- Magic Luscious Spirit Sounds
update public.events set lineup = '{}'::text[] where id = 'fef5f8ec-58ae-462d-9805-73cca211012e' and lineup is null; -- Motown On Mondays
update public.events set lineup = array['Mousai REMIX']::text[] where id = '0c8d86e2-b040-4e69-ad4a-f567fd50b6bf' and lineup is null; -- Bold Voices: Alberga & Beethoven
update public.events set lineup = array['La Roux']::text[] where id = 'dd4a0e85-578b-4ecd-845c-6925ec8ccafb' and lineup is null; -- La Roux: The Old Flames Tour
update public.events set lineup = '{}'::text[] where id = 'f90e3f1d-3dba-4a7e-b2cc-33257912dcb0' and lineup is null; -- Bluegrass & Brews
update public.events set lineup = array['Jazz at Lincoln Center Orchestra', 'Wynton Marsalis']::text[] where id = '49eb9d8b-aec6-4bc6-a399-bf42c1afe942' and lineup is null; -- Jazz at Lincoln Center Orchestra with Wynton Marsalis
update public.events set lineup = array['Mania']::text[] where id = '634be6b4-444e-49fe-997b-5545f92e3bff' and lineup is null; -- Mania: The ABBA Tribute
update public.events set lineup = array['DJ Lampshade']::text[] where id = '021d4568-1f7d-419d-a587-b9d5b44cb45a' and lineup is null; -- Symmetry
update public.events set lineup = array['Gabriel Jacoby', 'Tiger Lewis']::text[] where id = '0784177e-a391-418a-963e-fb23362fc645' and lineup is null; -- Gabriel Jacoby – Gutta Child Tour
update public.events set lineup = array['Stephen Steinbrink', 'Kate Davis', 'Layperson']::text[] where id = '43cac7b2-5855-432e-ba12-d83f664d86e7' and lineup is null; -- Stephen Steinbrink + Kate Davis + Layperson
update public.events set lineup = array['The Smithereens', 'Star Collector']::text[] where id = '5f6c835a-d58c-40fe-9d6d-4ea8e09ea3a9' and lineup is null; -- The Smithereens with Special Guests Star Collector
update public.events set lineup = '{}'::text[] where id = '814fbcfe-d0ba-402f-98af-c94147907a7e' and lineup is null; -- Open Court - Improv Jam
update public.events set lineup = array['Denny Love']::text[] where id = '68a66572-b1cb-44f8-a6a4-5aabe1026017' and lineup is null; -- Denny Love: Show Love Tour
update public.events set lineup = array['Oregon Symphony', 'Jun Märkl', 'Karen Gomyo']::text[] where id = '18e52430-fa84-4cf7-9d3a-6a21e99e5d08' and lineup is null; -- Tchaikovsky's Romeo & Juliet
update public.events set lineup = array['DJ Andromeda']::text[] where id = '1ad3b0bb-c92f-4aac-84e2-69977a45e71d' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Oregon Symphony', 'Chloé van Soeterstède', 'Simon Trpčeski']::text[] where id = '0b880a3c-7b9b-4a09-9819-2ca9db82a981' and lineup is null; -- Ravel's Boléro
update public.events set lineup = array['Oregon Symphony', 'Chloé van Soeterstède', 'Simon Trpčeski']::text[] where id = '94a9835a-c5c8-43b6-82d8-633b7c05d5d3' and lineup is null; -- Bizet & Boléro
update public.events set lineup = array['Kendall Lujan']::text[] where id = 'fd57825b-b33f-4a22-8d51-273c7b5f37ea' and lineup is null; -- Kendall Lujan (Album Release)
update public.events set lineup = array['The Bouncing Souls', 'The Suicide Machines']::text[] where id = '2887adcc-7596-4400-b7a4-a07c947f64f0' and lineup is null; -- THE BOUNCING SOULS 'Born To Be Tour' with The Suicide Machines
update public.events set lineup = array['Ladysmith Black Mambazo']::text[] where id = '1ef29514-826b-41b2-b42a-a691a51a3afc' and lineup is null; -- Ladysmith Black Mambazo
update public.events set lineup = array['KBong', 'Johnny Cosmic']::text[] where id = '29a3ed25-87f1-46b3-a4f4-5ab40659a806' and lineup is null; -- The Movement Tour: Winter 2027
update public.events set lineup = array['DJ Andromeda']::text[] where id = 'c50ce63a-7ebf-4514-b30f-f08229a34281' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Oregon Ballet Theatre']::text[] where id = 'e0ebe4f9-34c6-4ba0-a413-7e5b94a5bc79' and lineup is null; -- We're All Mad Here (Alice in Wonderland)
update public.events set lineup = array['Bella Poarch']::text[] where id = '974cdd49-10bb-4ec9-afab-4d7bf2e8cd27' and lineup is null; -- Bella Poarch Presents Picnic at the Cemetery Tour
update public.events set lineup = array['Trampled by Turtles']::text[] where id = 'd1074ad9-13df-42b6-ab15-990af47fda1f' and lineup is null; -- Trampled by Turtles
update public.events set lineup = array['5 Guys Named Moe']::text[] where id = '14782c32-a67a-4018-ad0c-99c8eaddf33b' and lineup is null; -- 5 Guys Named Moe
update public.events set lineup = array['Reverend Horton Heat']::text[] where id = '6f1c7b75-a474-40cc-aa12-3387f6610ef4' and lineup is null; -- Reverend Horton Heat with Special Guest
update public.events set lineup = array['Eddie 9V']::text[] where id = 'be12425a-7e1c-4608-9499-0e8f156c5661' and lineup is null; -- Eddie 9V
update public.events set lineup = array['Oregon Ballet Theatre']::text[] where id = 'af2daf97-4f74-4761-9f6c-038210188820' and lineup is null; -- We're All Mad Here (Alice in Wonderland)
update public.events set lineup = array['José James']::text[] where id = '5a99459a-6c19-40a4-ac14-088e2b0aa56d' and lineup is null; -- José James Sings Sinatra
update public.events set lineup = array['Charlie Berens']::text[] where id = 'a127612b-9213-4cde-a512-86865a7b446c' and lineup is null; -- Charlie Berens: The Lost and Found Tour
update public.events set lineup = array['Craig Carothers', 'Kristen Grainger & Dan Wetzel', 'Tom May', 'The Horsenecks', 'Clara Baker', 'Kim Stafford']::text[] where id = 'a96f48d1-4419-4cdb-846c-d0f174aa7b82' and lineup is null; -- 38th Annual Winterfolk – A Benefit for Transition Projects
update public.events set lineup = '{}'::text[] where id = 'f71ab897-1a6e-4fee-b0bc-7d7f3c2cfe2a' and lineup is null; -- Rumble At The Roseland #137
update public.events set lineup = array['Oregon Symphony', 'Jun Märkl', 'Karen Gomyo']::text[] where id = '155a4fb6-b961-4dd0-a59d-2d77154e16cb' and lineup is null; -- Tchaikovsky's Romeo & Juliet
update public.events set lineup = array['DJ Andromeda']::text[] where id = '3c34cb87-898a-409e-9acf-6872f872885e' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Jason Cheny']::text[] where id = '5b5c3c86-ba67-402e-bd28-beccc445a330' and lineup is null; -- Jason Cheny
update public.events set lineup = array['Ryan Conner']::text[] where id = '5bcc6dea-2338-4723-88a0-3ddaaca650f4' and lineup is null; -- Ryan Conner
update public.events set lineup = array['Alt Bloom', 'Doublecamp']::text[] where id = 'cde0632d-3f12-4b4b-957b-ad31bf81c14e' and lineup is null; -- Alt Bloom / Doublecamp – Camp Bloom Tour
update public.events set lineup = '{}'::text[] where id = 'e517d2f9-5e27-41f1-bfbc-da0927d83c48' and lineup is null; -- Heated Dance Party: The Ultimate Rivalry Night
update public.events set lineup = array['Reverend Horton Heat']::text[] where id = '829d76a1-d443-4720-a7e3-a08b72502dff' and lineup is null; -- Reverend Horton Heat with Special Guest
update public.events set lineup = array['LAYZ', 'SampliFire', 'Kliptic']::text[] where id = '8a0d8822-6892-4408-8f16-44da4224eba3' and lineup is null; -- LAYZ Presents: OUTNUMBERED TOUR
update public.events set lineup = array['Oregon Ballet Theatre']::text[] where id = 'b5471fe5-8b56-4306-9ea1-ab2a14916780' and lineup is null; -- We're All Mad Here (Alice in Wonderland)
update public.events set lineup = array['Oregon Symphony', 'Jun Märkl', 'Karen Gomyo']::text[] where id = 'cd3a483c-dd13-4af5-a900-d3da9ae24733' and lineup is null; -- Tchaikovsky's Romeo & Juliet
update public.events set lineup = '{}'::text[] where id = '5f3b4216-28d1-4546-bf3d-fb1e38127585' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = 'c9112aa3-f083-4501-9310-a76d12aa2527' and lineup is null; -- Ballet of Lights: Sleeping Beauty in a Sparkling Show
update public.events set lineup = array['Isabeau Waia''u Walker']::text[] where id = '169d1a6b-beaa-470e-8931-84aaf428a973' and lineup is null; -- Monthly Open Mic at the Off Beat
update public.events set lineup = array['2hollis', 'Lucy Bedroque', 'Conceal']::text[] where id = '75a056cc-078b-41e3-a0dd-a892d7081b6f' and lineup is null; -- 2hollis: The Pirouette Tour
update public.events set lineup = array['Rayland Baxter', 'John-Robert']::text[] where id = 'bea91206-a326-4f98-b692-87903e5815d8' and lineup is null; -- Rayland Baxter: The True Violet Tour
update public.events set lineup = '{}'::text[] where id = '0fc5f456-ba06-4b8b-aabb-fac903b8850c' and lineup is null; -- Open Court - Improv Jam
update public.events set lineup = array['Upon Your Dead Body']::text[] where id = '0749e4ad-2698-4eaa-93aa-588df9e8efa5' and lineup is null; -- Upon Your Dead Body
update public.events set lineup = array['Oregon Symphony', 'Chien-Kim-Watkins Trio']::text[] where id = 'bbc62796-3f63-47fc-abd8-dfc81b0857af' and lineup is null; -- Mendelssohn's Italian Symphony
update public.events set lineup = array['Trish Toledo', 'The Charities']::text[] where id = '5a2a6f97-acbd-4722-8ba1-af81d5cd8b3c' and lineup is null; -- Trish Toledo with The Charities
update public.events set lineup = array['Gretchen Parlato']::text[] where id = 'dbc59cf1-cc54-44a2-8b9c-7ed5d0d5a736' and lineup is null; -- Biamp Portland Jazz Festival Presented by PDX Jazz: Gretchen Parlato
update public.events set lineup = array['Oteil & Friends', 'Steve Kimock', 'Jason Crosby', 'Lamar Williams Jr.', 'Johnny Kimock', 'Tom Guarna']::text[] where id = 'e0b52fb0-b33e-44bf-84de-ff20a926eb6e' and lineup is null; -- Oteil & Friends featuring Steve Kimock, Jason Crosby, Lamar Williams J
update public.events set lineup = array['Clutch', 'Corrosion of Conformity', 'Agnostic Front', 'Chuck Ragan']::text[] where id = '39b09629-42df-46b4-a5b2-c5681e1a7a79' and lineup is null; -- CLUTCH: Give the People What They Want!
update public.events set lineup = array['Haken', 'Thank You Scientist', 'Einar Solberg']::text[] where id = '3e89875c-a473-45ca-9804-2949180c30f9' and lineup is null; -- Haken - In A Fever Dream Tour
update public.events set lineup = array['Noah Rinker']::text[] where id = 'd268ffbf-ef8f-4047-9572-7baaaf02daf6' and lineup is null; -- Noah Rinker
update public.events set lineup = array['David Nihill']::text[] where id = '68cc02a0-7887-4030-8b11-30edc53a0324' and lineup is null; -- David Nihill: Taking Tangents Tour
update public.events set lineup = array['Stanley Clarke', 'Hiromi', 'PUBLIQuartet']::text[] where id = '8415f239-57fc-458a-b39e-1160a10bc5be' and lineup is null; -- Stanley Clarke & Hiromi featuring PUBLIQuartet - A Celebration of the 
update public.events set lineup = array['SML']::text[] where id = 'bbee6d37-48da-47ea-bf97-aa200c9c4aa6' and lineup is null; -- SML - Night 1
update public.events set lineup = array['Hayden Coffman']::text[] where id = '04008e14-badf-45cd-bf25-5ca7a8d556fc' and lineup is null; -- Hayden Coffman
update public.events set lineup = array['Grateful Shred']::text[] where id = '028280e9-a863-4521-aa43-5f3ed3534352' and lineup is null; -- Grateful Shred
update public.events set lineup = array['SML']::text[] where id = '52120a7d-3cce-4d10-8961-e1e9660ad3a6' and lineup is null; -- SML - Night 2
update public.events set lineup = array['Chelsea Cutler', 'googly eyes']::text[] where id = '6b834842-1e8a-4cb0-9967-33a06c3261c6' and lineup is null; -- Chelsea Cutler - IS THIS THE END? Tour
update public.events set lineup = array['Chamber', 'Concealer', 'Dream Fatigue']::text[] where id = '9932c1a9-7347-4bc7-80c3-9d203d251005' and lineup is null; -- Chamber, Concealer, Dream Fatigue & Guests @ High Limit Room
update public.events set lineup = array['Mod Sun']::text[] where id = 'c14d424b-dfb4-40b1-80a6-e921698a8411' and lineup is null; -- Mod Sun: Don't Be A Poet Tour
update public.events set lineup = array['Sam Girl']::text[] where id = 'f0adb2b8-2cfa-4264-bc2d-dac0e7212dc8' and lineup is null; -- Sam Girl
update public.events set lineup = '{}'::text[] where id = '34955692-c13b-4fd1-8821-0f056c4a7ae0' and lineup is null; -- LGBTQIA+ Improv Jam!
update public.events set lineup = '{}'::text[] where id = '0f8797f7-5690-49d4-8efe-16a507f5c2cb' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = 'a76e17c2-f3a6-4c73-b682-450862a23b0d' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = array['Nervosa', 'Castrator', 'Anger Within']::text[] where id = '33703692-5e32-4274-8225-1bf532f260b7' and lineup is null; -- NERVOSA with Castrator & Anger Within
update public.events set lineup = '{}'::text[] where id = '7d55d37b-38d1-4cdc-bb0f-420172f156e8' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = array['Sylvie']::text[] where id = 'ad21426b-952b-4820-a1e3-a44bdbbb961a' and lineup is null; -- Sylvie
update public.events set lineup = array['Ladysmith Black Mambazo']::text[] where id = 'c02b1ae6-bbfa-4dc1-a50b-4666fbbca050' and lineup is null; -- Ladysmith Black Mambazo
update public.events set lineup = array['Reverend Horton Heat']::text[] where id = '150303f9-f403-4bf5-bfc6-1a6c6f6373db' and lineup is null; -- REVEREND HORTON HEAT with Special Guest
update public.events set lineup = array['Mike Gordon']::text[] where id = 'f9188c49-dd06-4c91-a615-3a0d6288b6a4' and lineup is null; -- An Evening With Mike Gordon
update public.events set lineup = '{}'::text[] where id = '31725205-a2fe-4a58-81f0-f784d7af1026' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = '6aec6169-9588-473c-959d-aea89635c8c4' and lineup is null; -- Side Quest
update public.events set lineup = '{}'::text[] where id = '93b71a74-1cc8-447c-ba7a-9aae56768136' and lineup is null; -- Motown On Mondays
update public.events set lineup = array['Sylvan Esso']::text[] where id = '54d16d22-fb56-4d6c-b6af-6d377f75fd16' and lineup is null; -- Sylvan Esso
update public.events set lineup = array['Dirty Dozen Brass Band', 'Nathan & the Zydeco Cha Chas']::text[] where id = 'f01a94a1-fae9-4ae1-8310-89835266e436' and lineup is null; -- Mardi Gras Mambo – Featuring the Dirty Dozen Brass Band and Nathan & t
update public.events set lineup = array['Sylvan Esso']::text[] where id = 'ad10045f-7f4f-42e6-867d-bff7565edde2' and lineup is null; -- Sylvan Esso
update public.events set lineup = array['DJ Lampshade']::text[] where id = '9826f01e-609f-4896-b716-c8e412737e8d' and lineup is null; -- Symmetry
update public.events set lineup = array['Madball', 'Cutthroat', 'Brick By Brick']::text[] where id = '6660d02f-a386-4b6a-ae8d-15c32ccfec0c' and lineup is null; -- Madball
update public.events set lineup = '{}'::text[] where id = 'f755d6ae-e64b-47de-97c5-1f7d11b0741e' and lineup is null; -- Open Court - Improv Jam
update public.events set lineup = array['DJ Andromeda']::text[] where id = 'f7e69640-5fa2-469a-979f-af8ca4d085e9' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Beast In Black', 'Gloryhammer']::text[] where id = '1c9d3920-7cae-4dba-869f-4b05e97dcd43' and lineup is null; -- Beast In Black: North American Tour 2027
update public.events set lineup = array['Codefendants', 'Jakob Nowell', 'The Castle']::text[] where id = '218a5834-c4f1-4cca-8557-28b87a2badb2' and lineup is null; -- CODEFENDANTS + Jakob Nowell and THE CASTLE
update public.events set lineup = array['The Mavericks']::text[] where id = '2f65fa88-2eb0-4fd2-99fa-8bdea200bce6' and lineup is null; -- The Mavericks & Friends
update public.events set lineup = array['Gunhild Carling']::text[] where id = '4857cc60-8295-4530-9f34-fbbb0d83152a' and lineup is null; -- Gunhild Carling
update public.events set lineup = array['Dirtwire']::text[] where id = '75cdb3bd-a25a-4a16-bcb6-b9d388bd1275' and lineup is null; -- Dirtwire: Zodiac Tour
update public.events set lineup = '{}'::text[] where id = '5522e932-443e-4a69-8080-226377aa1bbf' and lineup is null; -- Mosaic Complex - Improv Comedy
update public.events set lineup = array['DJ Andromeda']::text[] where id = '9f9a9a41-c8ce-4b1c-b2be-b33537ec360f' and lineup is null; -- Weekends in the Asylum with DJ Andromeda
update public.events set lineup = array['Marian Hill', 'Terror Jr.']::text[] where id = '2822955a-fd3f-4cb1-beba-c800bcc630ef' and lineup is null; -- Marian Hill ACT TWO: THE TOUR
update public.events set lineup = '{}'::text[] where id = '776d3217-334a-4fe3-a1c1-01d06d1c6bad' and lineup is null; -- Kawaii Rave
update public.events set lineup = array['Acephalix', 'Sulfuric Cautery', 'Blood Monolith']::text[] where id = 'a3021f0d-364d-49de-b1cc-31ad62ac26c5' and lineup is null; -- ACEPHALIX, Sulfuric Cautery, Blood Monolith
update public.events set lineup = '{}'::text[] where id = '1b1f8ddc-bb79-48fb-a56c-a8a919550219' and lineup is null; -- Emo vs. Pop-Punk: Myspace Music Video Party
update public.events set lineup = array['Sparklmami', 'Dani Offline']::text[] where id = '6baa45d4-e17e-4d6a-bc32-36a8e6e517ff' and lineup is null; -- Sparklmami
update public.events set lineup = array['Oregon Symphony']::text[] where id = '6d1ff190-8568-4c0f-b362-6c88157dc057' and lineup is null; -- How to Train Your Dragon 2 in Concert
update public.events set lineup = '{}'::text[] where id = 'f59566ed-1b1a-4612-a308-4898e1fddfd0' and lineup is null; -- Line 'em Up - Queer Line Dancing
update public.events set lineup = array['Caskets', 'Nerv', 'True North']::text[] where id = 'ac16346a-907c-4794-b65d-70212907d582' and lineup is null; -- Caskets LIVE at The High Limit Room
update public.events set lineup = array['DeathByRomy', 'bodyimage']::text[] where id = '24cb1307-7e7a-4dcc-beb8-b1fb8b2e9884' and lineup is null; -- DeathByRomy Fever Tour
update public.events set lineup = array['Blue October']::text[] where id = '2a98b2cc-5afb-416f-b8cf-039942d20b5d' and lineup is null; -- Blue October: Foiled 20th Anniversary World Tour
update public.events set lineup = array['Valley', 'Moody Joody']::text[] where id = '8166df05-e61b-44a3-847f-3abf461138a5' and lineup is null; -- VALLEY - Do You Need to Be Entertained Tour
update public.events set lineup = array['G. Love & Special Sauce', 'Todd Carey']::text[] where id = '9e62cd6b-753f-4531-8fa2-a260f245f462' and lineup is null; -- G. Love & Special Sauce - Yeah, It's That Easy 30th Anniversary Tour
update public.events set lineup = array['Sungazer']::text[] where id = 'd3f0ceb6-c43e-47e3-a605-43041182f742' and lineup is null; -- Sungazer
update public.events set lineup = array['Syd Heller', 'Olivia DeLaurentis']::text[] where id = '31e208b2-7942-4e9f-9f46-4ff7d5c4c1aa' and lineup is null; -- Syd & Olivia Talk Sh*t
update public.events set lineup = array['Oregon Symphony']::text[] where id = 'ac5688ca-aaa1-49d1-81c2-6f29a945d54f' and lineup is null; -- How to Train Your Dragon 2 in Concert
update public.events set lineup = '{}'::text[] where id = 'ffceb2e3-79c8-40b9-a09d-3e55a3d2e622' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = '{}'::text[] where id = '7fc02d1b-2115-4a2b-9863-142fd04c2ab8' and lineup is null; -- The Gauntlet
update public.events set lineup = array['Blue October']::text[] where id = '06df3db6-b753-4454-b64b-437096164c24' and lineup is null; -- Blue October: Foiled 20th Anniversary World Tour
update public.events set lineup = array['Jack Kays', 'Willowake', 'Dear Cincinnati']::text[] where id = '162384c5-4098-49cd-8d7e-b59768ab064c' and lineup is null; -- Jack Kays - Jack Kays And His Band
update public.events set lineup = array['Eluveitie', 'NiNi', 'Illumishade']::text[] where id = 'df089320-c6c7-4ec1-9d3f-530710186df5' and lineup is null; -- Eluveitie
update public.events set lineup = array['Magic Luscious Spirit Sounds']::text[] where id = '6331411b-29e0-4ae9-81db-f6f385760cf0' and lineup is null; -- Magic Luscious Spirit Sounds
update public.events set lineup = '{}'::text[] where id = '5009f730-6833-417e-bfc2-235baf94d466' and lineup is null; -- Motown On Mondays
update public.events set lineup = array['Tommy Lefroy', 'Al Olender']::text[] where id = 'f579a6c0-f248-4200-a5f5-dbf981e0ca5c' and lineup is null; -- Tommy Lefroy
update public.events set lineup = array['Girl Ultra']::text[] where id = '244c151e-ae4b-49c1-8bce-1e6bb8800beb' and lineup is null; -- Girl Ultra
update public.events set lineup = array['Caroline Rose']::text[] where id = '35a90fcb-c867-4017-a3b0-236ad1aefd91' and lineup is null; -- Caroline Rose
update public.events set lineup = array['Social Tango Project']::text[] where id = 'a2fc60b3-f29c-4cf4-80b6-db2676a7f713' and lineup is null; -- Social Tango Project
update public.events set lineup = '{}'::text[] where id = 'aea3376b-fe92-4f6c-8a6f-e13f35657a10' and lineup is null; -- Letterkenny Live
update public.events set lineup = '{}'::text[] where id = '07d7ac7b-48e2-4005-ad69-3d34e8b9385c' and lineup is null; -- Open Court - Improv Jam
update public.events set lineup = array['Oregon Symphony', 'Brent Havens', 'Juan Del Castillo']::text[] where id = 'd88a529f-aa6c-4f05-b26d-f4c32efcf3dd' and lineup is null; -- The Music of Journey
update public.events set lineup = array['Jazzmeia Horn']::text[] where id = '510fd76a-c5d5-45ea-b490-a611c674028f' and lineup is null; -- Biamp Portland Jazz Festival Presented by PDX Jazz: Jazzmeia Horn
update public.events set lineup = array['TopHouse']::text[] where id = '04ba7c09-7455-4602-9c45-5f88b1550aa2' and lineup is null; -- TopHouse
update public.events set lineup = array['Zingara', 'Gardella', 'Green Matter', 'Little Lion', 'Hairitage', 'Osyris', 'Baby Kush']::text[] where id = '68e83b49-cf82-4226-8971-641c25529449' and lineup is null; -- Zingara – The Aliens Are Making Sounds Tour (Two Nights)
update public.events set lineup = array['Blondshell']::text[] where id = '77692c37-3aa5-4fc9-a571-8bd17977742e' and lineup is null; -- Blondshell - Scaring Strangers Tour
update public.events set lineup = array['Michael Kosta']::text[] where id = '0d545e0c-f9b4-4163-a967-f933582fec2e' and lineup is null; -- Michael Kosta
update public.events set lineup = array['Bobby Rush']::text[] where id = '76367ad4-6d30-4f4e-afe2-7001b2779320' and lineup is null; -- Bobby Rush: An Intimate Night of Stories & Songs
update public.events set lineup = array['strongboi']::text[] where id = '788f2fee-1264-4d79-8413-27ab9abb820e' and lineup is null; -- strongboi headline tour 2027
update public.events set lineup = array['Surgery Season', 'Temple Grandin', 'Years of Sun']::text[] where id = 'be5f79f9-3756-4b64-853a-4e73f0307d87' and lineup is null; -- Surgery Season + Temple Grandin + Years of Sun
update public.events set lineup = array['Lila Downs', 'Bobby Torres Ensemble', 'Forest Grove High School Mariachi Tradición']::text[] where id = 'e3013283-a7c2-45f3-adc5-7c8a4a7ab772' and lineup is null; -- Biamp Portland Jazz Festival: Lila Downs with Bobby Torres Ensemble
update public.events set lineup = array['Zoltan Kaszas']::text[] where id = '6542d954-6b96-4555-ae85-4f39f45dbfb7' and lineup is null; -- Zoltan Kaszas: Comedy Special Taping (Late Show)
update public.events set lineup = array['Jessie Leigh']::text[] where id = '93115db3-9b1f-45ac-ad06-a2044a25d3ae' and lineup is null; -- Jessie Leigh
update public.events set lineup = array['Oregon Symphony', 'Su-Han Yang']::text[] where id = '8ff60f6c-23a9-447d-945e-feeda99623f7' and lineup is null; -- A Musical Journey Across the Galaxy
update public.events set lineup = '{}'::text[] where id = 'daaeefb5-0c04-46ef-a5e0-bad5fbd25cf4' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = 'ad229043-a506-4be7-908a-8aff884c27b3' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = '{}'::text[] where id = 'e11ea2d5-a62b-4205-a6bb-91961cf98e8d' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = array['Frank Turner & The Sleeping Souls', 'Skinny Lister', 'Beans On Toast']::text[] where id = '6f29016e-3fb2-480d-ba8f-160afd4a59c1' and lineup is null; -- Frank Turner & The Sleeping Souls: Last Evenings World Tour
update public.events set lineup = array['Stumptown Sirens Jazz Orchestra']::text[] where id = '90cdd43d-1946-4fe2-93ba-bd26c590cac8' and lineup is null; -- Biamp Portland Jazz Festival Presented by PDX Jazz: Stumpton Sirens Ja
update public.events set lineup = '{}'::text[] where id = 'b8c11168-bae5-484d-8851-edb5e8a068c6' and lineup is null; -- Motown On Mondays
update public.events set lineup = array['Boundaries', 'Spite', 'The Callous Daoboys', 'Your Spirit Dies']::text[] where id = '13e4047e-a095-40bc-a87d-a6b6b1a71e59' and lineup is null; -- Boundaries
update public.events set lineup = array['Danielle Ponder']::text[] where id = '241e7864-b041-4510-a0f1-e2777c7b260d' and lineup is null; -- Danielle Ponder - Everything Has Changed: The Tour
update public.events set lineup = array['Noah Gundersen', 'Nathan Evans Fox']::text[] where id = '27322e4b-bbbd-49a9-82b5-e71abc9f9054' and lineup is null; -- Noah Gundersen: Rites of Spring Tour
update public.events set lineup = array['Preservation Hall Jazz Band']::text[] where id = '5c911ff0-6f0b-462e-9b9a-840c7d6f3647' and lineup is null; -- Preservation Hall Jazz Band
update public.events set lineup = array['The Lemonheads', 'Jakki & the Pink Smudge', 'Risley']::text[] where id = '750fb059-7946-40e5-a5df-b70262f06235' and lineup is null; -- The Lemonheads: The Love Chant Tour
update public.events set lineup = array['Particle Kid', 'Daniel Lanois']::text[] where id = '17f92436-9916-4319-8911-a7769f44c685' and lineup is null; -- Biamp Portland Jazz Festival: Particle Kid / Daniel Lanois
update public.events set lineup = array['Daniel Donato''s Cosmic Country']::text[] where id = '5714d63c-a0a3-4d2c-a5c1-eaa71e73b561' and lineup is null; -- Daniel Donato's Cosmic Country
update public.events set lineup = array['Grace Potter & The Trespassers', 'Langhorne Slim']::text[] where id = '83c2524e-31c4-4ec1-8b54-7e7dd51f3217' and lineup is null; -- Grace Potter & The Trespassers- The Trespasser Tour
update public.events set lineup = array['ACTORS', 'Hallows', 'The Discussion', 'DJ Skully']::text[] where id = 'f5cbb64f-f3de-446c-ae1e-9d304d455b03' and lineup is null; -- ACTORS
update public.events set lineup = array['Liza Treyger']::text[] where id = '4c6fc431-fa4c-420c-82aa-45054e9f2c14' and lineup is null; -- Liza Treyger
update public.events set lineup = array['Rowena Wise']::text[] where id = '709d3549-1d64-4d9d-9e67-c9e0c25ace30' and lineup is null; -- Rowena Wise - Bad Things Feel Good* - North America
update public.events set lineup = array['Daniel Donato''s Cosmic Country']::text[] where id = 'aa4b74a8-c49b-42c2-a025-53310a495f06' and lineup is null; -- Daniel Donato's Cosmic Country
update public.events set lineup = array['Fenne Lily']::text[] where id = '7b6bb88a-7406-4188-8ad2-7f4bb41e9747' and lineup is null; -- Fenne Lily
update public.events set lineup = array['Slicker']::text[] where id = '1978c1ce-285d-4f14-97dd-4899c4188a78' and lineup is null; -- Slicker
update public.events set lineup = '{}'::text[] where id = 'ae4b3cc7-7d76-4794-aec3-0b012b6167b7' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = 'aad6691f-03c6-4695-ad38-a9dbeb424cf2' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = '{}'::text[] where id = '0a7e8f95-4184-422d-8bd6-6b3036e94c82' and lineup is null; -- The Gauntlet
update public.events set lineup = array['Dan Reeder', 'Peggy Reeder']::text[] where id = '438d52a4-d2c2-4ef1-9d09-af01f5eee7c5' and lineup is null; -- Dan and Peggy Reeder
update public.events set lineup = array['Death From Above 1979']::text[] where id = 'da78910d-02dc-4780-8817-5ae8c91829d0' and lineup is null; -- Death From Above 1979 - Private Lives Tour
update public.events set lineup = array['Delta Sleep', 'Pure Hex']::text[] where id = '713a9db7-8168-4eff-84a2-c8cc0186133a' and lineup is null; -- Delta Sleep
update public.events set lineup = array['The Mary Wallopers']::text[] where id = '8bcf4b6a-1592-4839-8480-c177ee561f59' and lineup is null; -- The Mary Wallopers
update public.events set lineup = array['Caiola']::text[] where id = 'a4de0530-bfab-4ec2-b7bb-ccb71460896d' and lineup is null; -- Caiola
update public.events set lineup = array['American Culture', 'Spiderling', 'Bory', 'How Strange It Is']::text[] where id = 'b02b855b-a791-46d7-9235-20a60559e70d' and lineup is null; -- American Culture (Denver) + Spiderling + Bory + How Strange It Is
update public.events set lineup = array['Hudson Freeman', 'Sean Solomon']::text[] where id = 'be432c80-047e-4d1a-aeab-6be4cc130cda' and lineup is null; -- Hudson Freeman - This Tour Is Doomed
update public.events set lineup = array['Truck Violence', 'Concrete Vehicles']::text[] where id = 'd0d8e2cc-9b42-48f6-8bf0-7b809a61b788' and lineup is null; -- Truck Violence • Concrete Vehicles • Local TBA
update public.events set lineup = array['World News']::text[] where id = 'eb05f7e7-6975-4f64-8c10-bcd88e6f0e60' and lineup is null; -- World News
update public.events set lineup = array['Crystal Methyd']::text[] where id = '9c55799b-39fc-4f91-98f5-5a3f76b497b3' and lineup is null; -- CRYSTAL METHYD The Enchanted Forest - Meet & Greet ADD-ON
update public.events set lineup = array['Thomas Dollbaum']::text[] where id = '4ad865a8-9587-437a-96d4-bd00f1658752' and lineup is null; -- Thomas Dollbaum
update public.events set lineup = array['Crystal Methyd']::text[] where id = '02e3bcc1-91b4-499e-9f8e-9bc48c9a9cf4' and lineup is null; -- CRYSTAL METHYD The Enchanted Forest
update public.events set lineup = array['Letters to Lions']::text[] where id = '7118326c-7c21-4444-a302-755d615e7867' and lineup is null; -- Letters to Lions
update public.events set lineup = array['Susannah Joffe']::text[] where id = 'db2d905c-7a9e-4c5a-a5e7-fa03a9ba12bc' and lineup is null; -- Susannah Joffe - The Dust Settles Tour
update public.events set lineup = array['Oregon Symphony', 'Kevin John Edusei', 'Vadim Gluzman']::text[] where id = '0d0bbd45-e836-47c5-8657-8fbff8d39aea' and lineup is null; -- Rachmaninoff's Symphony No. 3
update public.events set lineup = array['NW Dance Project']::text[] where id = '8f1c9a9c-e546-47f7-abf0-f238caf08b48' and lineup is null; -- Spring
update public.events set lineup = array['Joel Gibson Jr.']::text[] where id = '7ac918f9-c999-49f3-8585-65c99c1ffaa7' and lineup is null; -- Joel Gibson Jr.
update public.events set lineup = array['Rising Appalachia', 'Buffalo Kin']::text[] where id = '2ed8bfb2-4c9c-416c-b8e8-6af1419daf15' and lineup is null; -- Rising Appalachia - Trade My Troubles Tour (Late Show)
update public.events set lineup = array['Oregon Symphony', 'Kevin John Edusei', 'Vadim Gluzman']::text[] where id = 'e2900799-d762-454d-9778-416da1d14106' and lineup is null; -- Rachmaninoff's Symphony No. 3
update public.events set lineup = '{}'::text[] where id = '5cd4b4ea-add1-423e-9e53-9f3314c0169b' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = array['Isabeau Waia''u Walker']::text[] where id = '11ce7009-6792-48ad-aae3-2148dc5e63ff' and lineup is null; -- Monthly Open Mic at the Off Beat
update public.events set lineup = '{}'::text[] where id = '72f6152e-0455-408d-8eb4-289dca0cf0fd' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = array['Hans Williams']::text[] where id = 'ac7c7b46-cedd-40de-92d3-7d7b58632a2f' and lineup is null; -- Hans Williams
update public.events set lineup = array['David Kushner']::text[] where id = 'a87eb03e-cf6a-4bf3-aa1b-b1874a44106f' and lineup is null; -- David Kushner World Tour
update public.events set lineup = '{}'::text[] where id = 'ea2e6836-ef65-43ed-9f17-d899ff7ba890' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = '4bbb7eef-b7a3-4e61-9fcd-1c08a3ab25f5' and lineup is null; -- Motown On Mondays
update public.events set lineup = array['Rickshaw Billie''s Burger Patrol', 'MKULTRA']::text[] where id = 'f1545cf0-9b6a-46f2-8c1a-5978dd3b56b2' and lineup is null; -- Rickshaw Billie's Burger Patrol - Ca$h Grab Tour
update public.events set lineup = array['Kaki King']::text[] where id = 'dd3617c5-e36a-4a31-aa75-583797d2bef1' and lineup is null; -- Kaki King
update public.events set lineup = array['Moon Walker', 'That Handsome Devil', 'Human Zoo']::text[] where id = '4d77d472-660c-4a9a-92e0-d38116d1cf49' and lineup is null; -- Moon Walker & That Handsome Devil with Human Zoo
update public.events set lineup = array['VNV Nation']::text[] where id = '1d48e2a6-e752-46ed-a0f4-849c1c1bbf9c' and lineup is null; -- VNV Nation - An Evening With
update public.events set lineup = array['REV3RENT', 'Mauled', 'Destroy All! Humans', 'Displaced']::text[] where id = '0024493c-c73c-452c-ae32-9884c1e45d56' and lineup is null; -- REV3RENT
update public.events set lineup = array['Tyr', 'Dynazty', 'Dominum', 'Edge of Paradise']::text[] where id = '25d4ca39-5f75-4e79-8bec-410c85e44958' and lineup is null; -- Tyr & Dynazty
update public.events set lineup = array['Greta Van Fleet']::text[] where id = 'b78f8c0d-7af4-4d2d-8ae6-cada7c65a8e3' and lineup is null; -- Greta Van Fleet: Into the Beginning
update public.events set lineup = array['Wheeler Walker Jr.']::text[] where id = '03bedba8-1e2b-4422-a31f-674e92f2150a' and lineup is null; -- Wheeler Walker Jr. - Pullin' Out: The Farewell Tour
update public.events set lineup = array['Kash''d Out', 'Cydeways']::text[] where id = '6e52f441-801b-453e-84fc-950b57e78a60' and lineup is null; -- Kash'd Out w/ Cydeways
update public.events set lineup = array['Vacations', 'TWEN']::text[] where id = '7c88d5a6-e530-4f19-8a1b-90e5d710b22a' and lineup is null; -- Vacations - Pursuit of Anything Tour
update public.events set lineup = array['Larry and His Flask', '1876']::text[] where id = 'aa48b2a5-16e8-44ab-b866-93d662cca7f8' and lineup is null; -- Larry and His Flask
update public.events set lineup = '{}'::text[] where id = 'c65aef9a-fa18-42e6-9357-791ee522f4a1' and lineup is null; -- Mosaic Complex - Improv Comedy
update public.events set lineup = array['Will Burkart']::text[] where id = '411edfa4-3d64-4903-894d-bc88bcc6ec6f' and lineup is null; -- Will Burkart
update public.events set lineup = array['The Damned', 'Mudhoney']::text[] where id = 'b6699559-8c5f-460c-ae1e-58c58c7c712e' and lineup is null; -- THE DAMNED – FINAL DAMNATION 50
update public.events set lineup = array['Sadurn']::text[] where id = '2518c942-2ba1-4b25-9867-55f7bb4bbc7e' and lineup is null; -- Sadurn
update public.events set lineup = array['Jersey']::text[] where id = '37c2e7b1-a0b0-4f49-997c-aeaefad07e61' and lineup is null; -- Jersey
update public.events set lineup = array['Valencia Grace']::text[] where id = 'e5fd3f29-d621-4f32-9626-cdc470966499' and lineup is null; -- Valencia Grace
update public.events set lineup = array['Stomach Book', 'Shteppi', 'Aren''t We Amphibians']::text[] where id = '665d58d3-fefd-4ca2-95ff-e3fbad5f7672' and lineup is null; -- Stomach Book
update public.events set lineup = array['The Chats', 'Chain Whip', 'Gymshorts']::text[] where id = '70a58cfb-b093-40a3-a1b9-315b0bac99e9' and lineup is null; -- The Chats US Tour
update public.events set lineup = array['moe.']::text[] where id = 'ef518cd2-2fb2-4ccc-bb6e-ade4a3f2961d' and lineup is null; -- moe.
update public.events set lineup = array['Enter Shikari', 'letlive.', 'Initiate']::text[] where id = 'd29a07c0-dcaf-41ab-b7e2-dd44aeecc31b' and lineup is null; -- Enter Shikari: 2027 Tour
update public.events set lineup = array['Oregon Symphony', 'Mario Venzago', 'Zlatomir Fung']::text[] where id = '4f1f7b51-03b3-454b-b1d4-502ff89b4b6f' and lineup is null; -- Don Quixote
update public.events set lineup = array['Gus Dapperton']::text[] where id = 'e6c7fab0-ce42-4206-ad05-34b14f09fa3f' and lineup is null; -- Gus Dapperton: 4 Dear Life Tour
update public.events set lineup = array['Oregon Symphony', 'Mario Venzago', 'Zlatomir Fung']::text[] where id = 'f20e7a7f-8881-41da-a942-7f640fc15090' and lineup is null; -- Don Quixote
update public.events set lineup = '{}'::text[] where id = '1ab633e7-8ce4-4e6a-8610-e924e4b8b908' and lineup is null; -- LGBTQIA+ Improv Jam!
update public.events set lineup = '{}'::text[] where id = '12fc0925-aa65-479a-9c22-e3e57905be0b' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = 'a0d8118c-ee61-4dfc-9e64-ce5171192791' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = array['Hans Zimmer']::text[] where id = 'bbd253ac-9384-4f88-a16e-808ecc0cad42' and lineup is null; -- Hans Zimmer Live: The Next Level
update public.events set lineup = '{}'::text[] where id = 'd815a93e-eaa7-4015-9fb6-3c4797df7cdc' and lineup is null; -- The Gauntlet
update public.events set lineup = array['Rocky Dale Davis']::text[] where id = '1f94a458-2615-4e85-87a1-c64b6866a5c4' and lineup is null; -- Rocky Dale Davis
update public.events set lineup = array['Joe Pug']::text[] where id = 'bd911e66-6bd2-4d62-8c2f-cbe75ecab6b9' and lineup is null; -- Joe Pug
update public.events set lineup = array['Destroy Boys', 'Illuminati Hotties', 'The Rat Utopia Experiment']::text[] where id = '1a667a77-aa34-4086-86b6-84d2d8124201' and lineup is null; -- Destroy Boys
update public.events set lineup = array['The HU', 'Apocalyptica', 'SKÁLD']::text[] where id = 'e36636b5-5260-403e-b473-e0ad5b905c93' and lineup is null; -- The HU x Apocalyptica
update public.events set lineup = array['Hippie Sabotage']::text[] where id = 'bc88e2cf-b9af-4c0e-aa5f-2e16ecdc0cab' and lineup is null; -- Hippie Sabotage: High Off Revolution Tour 2027
update public.events set lineup = array['Drakulas']::text[] where id = '298604eb-b067-419f-a1b9-68beb6d412c1' and lineup is null; -- Drakulas
update public.events set lineup = array['Alex Sampson']::text[] where id = '59a99387-0450-4498-8c2d-6cd5428c22ef' and lineup is null; -- Alex Sampson
update public.events set lineup = array['Kenny Feidler']::text[] where id = 'a00756a8-e945-4229-bdd0-9510e76086e6' and lineup is null; -- Kenny Feidler
update public.events set lineup = array['Meshuggah', 'Testament', 'Blood Incantation']::text[] where id = '318df8df-1851-4a33-abd2-2decef87ff8a' and lineup is null; -- Meshuggah: The Forty-Year Anomaly
update public.events set lineup = array['Chiodos', 'Hail The Sun', 'Buried in Spring', 'Emery']::text[] where id = '80e26c2f-dfa4-48a1-90b7-52c2ee0603e1' and lineup is null; -- Chiodos: All the World's a Stage
update public.events set lineup = array['Grateful Shred']::text[] where id = '889f0d95-973e-4345-b001-82beab273e01' and lineup is null; -- Grateful Shred
update public.events set lineup = '{}'::text[] where id = '38de151f-858c-4ef0-802a-462fb08f4abb' and lineup is null; -- The Gauntlet
update public.events set lineup = array['40 Fingers']::text[] where id = '2d4af083-1bb4-4f53-8e86-d32ad350ef4f' and lineup is null; -- 40 Fingers
update public.events set lineup = array['Bess Atwell']::text[] where id = 'a5c1bcfa-8fd9-4377-b925-5ccb7c6d9dd2' and lineup is null; -- Bess Atwell
update public.events set lineup = '{}'::text[] where id = 'f16fa1f1-40a9-46f6-8765-43212b3cdcb0' and lineup is null; -- Magic Luscious Spirit Sounds
update public.events set lineup = array['Ruby Waters']::text[] where id = '127994c0-ed51-498a-a63d-9d8f3073a8e1' and lineup is null; -- Ruby Waters - Suppre$$ions North America Tour
update public.events set lineup = array['Nile', 'Coroner', 'Syn Absence']::text[] where id = '18c3edd4-7b7f-4437-b282-79739a7c57b2' and lineup is null; -- Nile + Coroner
update public.events set lineup = array['Rio Romeo']::text[] where id = '53a1ee70-b1ff-44dc-a5af-3460eb5738b9' and lineup is null; -- Rio Romeo - Personal Slot Machine Tour
update public.events set lineup = '{}'::text[] where id = 'db828618-0cb0-4401-afc6-e2144aaef065' and lineup is null; -- Motown On Mondays
update public.events set lineup = array['Bo Staloch']::text[] where id = '90358f33-e6bf-4228-a091-de74b28ed25c' and lineup is null; -- Bo Staloch — The 'Too Big, Too Big' Tour
update public.events set lineup = array['Snail Mail', 'Greg Mendez']::text[] where id = '0ee490cf-a56c-46e7-8dcb-5896697b35ba' and lineup is null; -- Snail Mail (Solo)
update public.events set lineup = array['Beach Bunny', 'Daisy Grenade']::text[] where id = '5c7a7eda-1c7c-4057-a60f-edf9cada3277' and lineup is null; -- Beach Bunny: Out of Office Tour
update public.events set lineup = array['Haywire', 'Dark Thoughts', 'Gvallow']::text[] where id = '16769329-2169-4cfe-96dc-e9a0f5f23076' and lineup is null; -- Haywire at the HLR Show Two
update public.events set lineup = array['Jimmy Rip', 'Jay Dee Daugherty', 'Jackson Smith', 'Chris Lightcap']::text[] where id = 'c0dbf850-795c-4507-a8e1-a79ead77175d' and lineup is null; -- The Music Of Tom Verlaine
update public.events set lineup = array['Charlie Ballantine']::text[] where id = 'e7f54402-d2c2-4bd7-ac60-58049c30ea15' and lineup is null; -- Soul'd Out Presents Charlie Ballantine
update public.events set lineup = '{}'::text[] where id = '0d8fa72f-d8a0-46ec-9a15-02c11b19aee3' and lineup is null; -- Open Court - Improv Jam
update public.events set lineup = array['Northlane', 'Aviana', 'Allt', 'Reliqa']::text[] where id = '05ce1f12-6529-4789-a39b-2110f24ed14c' and lineup is null; -- Northlane: THE ANEMOIA TOUR
update public.events set lineup = array['Sophia Stel']::text[] where id = 'd4ab0ec6-500a-43a7-921a-a92914897d82' and lineup is null; -- sophia stel: the greatest tour of all time
update public.events set lineup = array['Trixie Mattel', 'Katya Zamo']::text[] where id = '424f97c0-f0be-499b-849e-fd2ab7401160' and lineup is null; -- The Bald and the Beautiful LIVE: Very Bald, Very Beautiful
update public.events set lineup = array['NW Dance Project']::text[] where id = 'da960f96-d100-4d79-afb9-648ea9d5578a' and lineup is null; -- Spring
update public.events set lineup = array['Bertha']::text[] where id = '81b4590e-8935-400a-ab39-258205ff3ba5' and lineup is null; -- BERTHA: Grateful Drag
update public.events set lineup = array['Akira Yamaoka']::text[] where id = '48865621-4984-4f60-a482-7e1c83888112' and lineup is null; -- Akira Yamaoka
update public.events set lineup = array['Helena Deland']::text[] where id = '3ca9e120-e4a1-48c5-a6ee-9ce84748e10c' and lineup is null; -- Helena Deland
update public.events set lineup = array['Starset', 'Set It Off', 'Anberlin', 'Zero 9:36']::text[] where id = '31e4983f-5d6e-4910-bdb9-8413834a21bf' and lineup is null; -- STARSET – the [revelat10ns] t0ur
update public.events set lineup = array['Black Violin']::text[] where id = 'a1d95221-d1ef-46b8-bdc4-69c5f9a31130' and lineup is null; -- Black Violin
update public.events set lineup = array['Black Belt Eagle Scout']::text[] where id = '6457e65b-b293-47c8-838c-56122fc9d43f' and lineup is null; -- Black Belt Eagle Scout
update public.events set lineup = '{}'::text[] where id = 'cea401f5-a2df-4901-9390-31c682234dd2' and lineup is null; -- Foolish Fun Fest! Two Nights! April 2 & 3!
update public.events set lineup = array['The Elovaters', 'Dylan Cotrone']::text[] where id = 'f99ae0a6-741a-4725-84dd-99a6e4a0e021' and lineup is null; -- The Elovaters - Shark Belly Motel Tour
update public.events set lineup = array['Thao', 'V.V. Lightbody']::text[] where id = '05a0f208-27ca-4224-b862-b7c6c3586428' and lineup is null; -- THAO - "Show Me" Tour
update public.events set lineup = '{}'::text[] where id = 'f23dc9a7-c59b-410b-8fc9-74604639f592' and lineup is null; -- GLOW JOB 2027: GLOW HARD OR GLOW HOME (NIGHT 1)
update public.events set lineup = array['Michelle Wolf']::text[] where id = 'e0f3820c-e45d-45de-badb-7429c6ec6794' and lineup is null; -- Michelle Wolf: Best Job in the World
update public.events set lineup = array['Oregon Symphony']::text[] where id = '37c6f074-5325-430b-a616-de82811191a7' and lineup is null; -- Metropolis in Concert
update public.events set lineup = '{}'::text[] where id = '6950eada-f2cf-421b-844a-50910c87872f' and lineup is null; -- Glow Job 2027: Glow Hard or Glow Home (Night 2)
update public.events set lineup = array['Iceage']::text[] where id = 'f820073d-b758-4fe5-85ba-d79e86de30b8' and lineup is null; -- Iceage
update public.events set lineup = array['Rebel Canyon']::text[] where id = 'd2d3e4fb-63b2-47c8-907e-d68dd1429a30' and lineup is null; -- Rebel Canyon
update public.events set lineup = '{}'::text[] where id = '73b97eb0-e0a8-4f56-b953-933b5b150317' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = '79912c9e-09d4-46fa-b0cb-a63d3e61bfa6' and lineup is null; -- Ballet of Lights: Sleeping Beauty in a Sparkling Show
update public.events set lineup = '{}'::text[] where id = '98bff2ce-c3a0-4718-81e3-c5bea1fc2199' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = array['Rocco']::text[] where id = '3a5627f9-f34b-4913-8b12-7893469a67f6' and lineup is null; -- Rocco: The Comedy Romantic Tour (Pt. 1)
update public.events set lineup = array['Four Year Strong', 'Drug Church', 'Heart Attack Man', 'Sunbloc']::text[] where id = 'b584f277-76c2-49bf-a31e-c016027ece87' and lineup is null; -- Four Year Strong: Rise or Die Trying 25 Year Anniversary Tour
update public.events set lineup = array['Narrow Head', 'Horse Jumper of Love', 'Knumears', 'Worlds Worst']::text[] where id = '87673236-672f-4e22-a17e-0658e4741202' and lineup is null; -- Narrow Head
update public.events set lineup = '{}'::text[] where id = '6d8f0f1f-ee71-4a68-a5be-c7bf58423d6b' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = array['Magic Luscious Spirit Sounds']::text[] where id = 'bd6866ce-01d0-4594-b130-32a5060f8f12' and lineup is null; -- Magic Luscious Spirit Sounds
update public.events set lineup = array['Boy Throb']::text[] where id = '7f26a953-4d86-4e07-913e-c264d7be4960' and lineup is null; -- Boy Throb's Real Tour
update public.events set lineup = array['Bruce Cockburn', 'Jeff Pevar', 'Inger Nova']::text[] where id = 'ea4d1883-6fc9-4e87-9cb2-5a324829b339' and lineup is null; -- Bruce Cockburn with Jeff Pevar and Inger Nova
update public.events set lineup = array['The Damned', 'Mudhoney']::text[] where id = '26a83687-9aa0-4b49-ad20-9b6ca1749aec' and lineup is null; -- THE DAMNED – FINAL DAMNATION 50
update public.events set lineup = array['Sleaford Mods']::text[] where id = 'ab663431-45e0-4614-9dbb-31ef9c2e231b' and lineup is null; -- Sleaford Mods
update public.events set lineup = array['Horse Lords', 'Mariam Rezaei']::text[] where id = '713a8743-c172-4991-ad0a-734804709a22' and lineup is null; -- Horse Lords, Mariam Rezaei
update public.events set lineup = array['Robert Lester Folsom', 'Alex Amen']::text[] where id = 'b3721eb4-1fbf-4399-868d-bacdb2a7a3aa' and lineup is null; -- Robert Lester Folsom - Music and Dreams 50th Anniversary Tour
update public.events set lineup = array['Tove Lo', 'Coco & Clair Clair']::text[] where id = '5a70046f-14cd-4030-88a9-991ab80966db' and lineup is null; -- Tove Lo – Estrus Tour
update public.events set lineup = array['Ricky Montgomery']::text[] where id = '347a81a0-95fc-4cf6-b649-310acfeac60b' and lineup is null; -- Ricky Montgomery: The Monty Tour
update public.events set lineup = array['Terrian']::text[] where id = '0c63b2f5-67d2-480e-9340-a2b202c7a6c2' and lineup is null; -- Terrian: Mad Big World Tour
update public.events set lineup = array['The Chameleons', 'Rosegarden Funeral Party']::text[] where id = 'eca057a9-7b37-4247-8939-2538b83c7502' and lineup is null; -- The Chameleons
update public.events set lineup = array['Oregon Symphony', 'Oregon Chorale']::text[] where id = '75565508-db58-42c6-82c6-5dfdc643e61b' and lineup is null; -- RESIDENT EVIL: Symphony of Legacy
update public.events set lineup = array['Sam Fender']::text[] where id = '243cd1d0-4497-4ad9-93ea-caeba3fd2b65' and lineup is null; -- Sam Fender
update public.events set lineup = array['Conor Oberst']::text[] where id = 'a4ccee25-6790-41bd-8941-ac7a864b950d' and lineup is null; -- An Alleged Evening with Conor Oberst
update public.events set lineup = array['The Barbarians of California']::text[] where id = 'c567aba5-4c7f-40ba-a063-61de9e208f4a' and lineup is null; -- The Barbarians of California
update public.events set lineup = array['Adam Doleac']::text[] where id = 'ecefee61-46d3-4b56-b266-cc5b4c781151' and lineup is null; -- Adam Doleac
update public.events set lineup = array['BigXthaPlug']::text[] where id = '766b5b2f-fb77-42a6-9857-15a404b448a4' and lineup is null; -- BigXthaPlug – Better Over Time Tour
update public.events set lineup = array['Oregon Symphony', 'Ted Sperling', 'Micaela Diamond', 'Morgan James', 'Bryonha Marie']::text[] where id = '01cb7319-0118-4199-8354-07ade398ad81' and lineup is null; -- Clouds in My Coffee: Music of Joni Mitchell, Carole King & Carly Simon
update public.events set lineup = array['Tinashe']::text[] where id = 'b77386a5-0c4b-4cf8-b650-362239cdf06e' and lineup is null; -- Tinashe
update public.events set lineup = array['Oregon Symphony', 'Ted Sperling', 'Micaela Diamond', 'Morgan James', 'Bryonha Marie']::text[] where id = '6f611e56-802a-40d0-8d42-9191d0a8942d' and lineup is null; -- Clouds in My Coffee: Music of Joni Mitchell, Carole King & Carly Simon
update public.events set lineup = '{}'::text[] where id = '1dcb8bd5-7ec1-4364-95de-91a180c7d297' and lineup is null; -- LGBTQIA+ Improv Jam!
update public.events set lineup = '{}'::text[] where id = '3d88b703-2cb4-4e8b-9133-2bba0453e1e7' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = 'ea796a21-e95b-4eb8-b82d-813566fcce63' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = array['Queens of the Stone Age']::text[] where id = 'e43d02be-309a-4558-ae71-6e7b671b9c90' and lineup is null; -- Queens of the Stone Age
update public.events set lineup = '{}'::text[] where id = 'f1a0fa54-aeed-427b-8240-2618ba5e15a3' and lineup is null; -- The Gauntlet
update public.events set lineup = array['Fontaines D.C.', 'Westside Cowboy']::text[] where id = '5955b9d2-e6a8-43c6-b573-f236e67e3254' and lineup is null; -- Fontaines D.C.
update public.events set lineup = array['Panchiko', 'Puzzle', 'Korea Girl']::text[] where id = '49cdbc74-6f2c-4691-b4e1-7c8027a16705' and lineup is null; -- Panchiko
update public.events set lineup = array['Silversun Pickups', 'Hannah Cole']::text[] where id = '4aa64c95-5398-41c6-b16f-5d0f0a3ec5eb' and lineup is null; -- Silversun Pickups – Tenterhooks Tour
update public.events set lineup = array['DIIV', 'she''s green']::text[] where id = '14bfc404-88e7-4618-9cc8-18b3146944d0' and lineup is null; -- DIIV - ZIRP! The World
update public.events set lineup = array['Haiden Henderson']::text[] where id = 'be2251b7-37ab-4dce-b9ff-6a31bcb39b7b' and lineup is null; -- Haiden Henderson
update public.events set lineup = array['Too Many Zooz']::text[] where id = '0e896526-730a-45f3-a7c7-82fbd046331b' and lineup is null; -- Too Many Zooz: Audio Lipstick Tour
update public.events set lineup = array['Keo']::text[] where id = '1024610c-5763-4f66-a6e8-78d2bc8b589c' and lineup is null; -- Keo
update public.events set lineup = array['Lambrini Girls', 'Sprints']::text[] where id = '7c019f67-1335-4c17-b081-1715f3996d32' and lineup is null; -- Lambrini Girls: No Refunds Tour
update public.events set lineup = array['Clap Your Hands Say Yeah']::text[] where id = 'd061fa38-6a3f-43f0-a691-f4c0e82d6901' and lineup is null; -- Clap Your Hands Say Yeah
update public.events set lineup = array['WAAX']::text[] where id = 'f91b13fd-3f1f-46a7-96bc-63228f38ce1d' and lineup is null; -- WAAX
update public.events set lineup = '{}'::text[] where id = 'f556c2ae-721d-4e4d-a833-9af0d646ee5b' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = array['Isabeau Waia''u Walker']::text[] where id = '83664c05-48a9-4bb3-811c-7292c6610cf3' and lineup is null; -- Monthly Open Mic at the Off Beat
update public.events set lineup = '{}'::text[] where id = '856544ac-1c8a-4313-b118-a6d28deabfae' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = array['Iron Maiden']::text[] where id = '5f4ba513-c808-4420-90ae-e2368ad38de4' and lineup is null; -- Iron Maiden
update public.events set lineup = array['brakence']::text[] where id = '4f290c27-9d21-4416-aa25-698a2fab68dd' and lineup is null; -- brakence the marroW tour
update public.events set lineup = array['Royal Blood', 'Bodega']::text[] where id = 'ea8dc4ea-217f-4b88-bdec-ce3a3b2cfd10' and lineup is null; -- ROYAL BLOOD: North America 2027
update public.events set lineup = '{}'::text[] where id = 'd102a0a5-3cf0-420d-a02b-9d43eee51260' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = array['Magic Luscious Spirit Sounds']::text[] where id = '1373cb0c-81de-4ac1-8cd1-9c84b13ec7e9' and lineup is null; -- Magic Luscious Spirit Sounds
update public.events set lineup = array['Power Trip', 'Nails', '200 Stab Wounds', 'Steel Bearing Hand']::text[] where id = '8b28ab0f-4f7e-42b8-bf6e-5cac8a247e67' and lineup is null; -- Power Trip
update public.events set lineup = array['The Wellermen']::text[] where id = '3fd69115-2ca8-4973-9e5d-41437abdbf22' and lineup is null; -- The Wellermen
update public.events set lineup = array['45th Parallel Universe']::text[] where id = '2f88208f-404a-4ff7-b525-9636ac35a206' and lineup is null; -- Coming Together
update public.events set lineup = array['Shayfer James', 'Candi Carpenter']::text[] where id = '5b2de0ac-edb6-460c-80ac-49b41b14a633' and lineup is null; -- Shayfer James – Distress Call, Andromeda Tour 2027
update public.events set lineup = array['FKJ']::text[] where id = 'f2bf7d8e-c57d-4e8e-9fb6-424ddf682ac3' and lineup is null; -- FKJ
update public.events set lineup = array['SiM', 'Aurorawave', 'Within Destruction']::text[] where id = 'efb0a1a0-5b60-4970-8e3d-3934065d41ae' and lineup is null; -- SiM – Hooman After All World Tour
update public.events set lineup = array['TWRP', 'Jazz Emu']::text[] where id = '6799d32e-1f5e-4ad7-9e81-c564fcf22cda' and lineup is null; -- TWRP: The ACTION SEQUENCE TOUR
update public.events set lineup = array['The Warning', 'Wilt']::text[] where id = 'c0753d30-6e7b-486f-82f2-e9b88d0180eb' and lineup is null; -- The Warning – Everything's Falling World Tour
update public.events set lineup = array['Oregon Symphony', 'Nicholas McGegan', 'Steven Osborne']::text[] where id = 'ed8486eb-0cef-462d-a468-d298e3127b7d' and lineup is null; -- Beethoven's Emperor
update public.events set lineup = '{}'::text[] where id = '09237792-52ca-4317-8e8b-0d1148f1ddc5' and lineup is null; -- Mosaic Complex - Improv Comedy
update public.events set lineup = array['Sindhu Vee']::text[] where id = 'ce84c9b5-0dbd-49f1-a6f7-54fd3104bf08' and lineup is null; -- Sindhu Vee: Swanky
update public.events set lineup = array['Veaux']::text[] where id = 'ab0247bf-fdbb-46c2-9974-568f5d3ffe34' and lineup is null; -- Veaux
update public.events set lineup = array['Macseal', 'Kerosene Heights', 'Flycatcher', 'Park National']::text[] where id = 'fb2c5259-475e-4af7-a12f-003f5dab8f6b' and lineup is null; -- Macseal
update public.events set lineup = array['The RUSH Collective']::text[] where id = '9eaf9e3a-3b8a-4dbb-a15e-3d024f006790' and lineup is null; -- Portland's 5th Annual RUSH Party with The RUSH Collective
update public.events set lineup = '{}'::text[] where id = 'd81901d4-7169-4d26-95cb-c8b638549800' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = '8f2c58a5-e132-4198-9bda-43c4a5b8df1d' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = array['Dara Ó Briain']::text[] where id = '44246cb5-7159-4141-a684-ad3ccda8f293' and lineup is null; -- Dara Ó Briain: Re:Creation
update public.events set lineup = '{}'::text[] where id = '60929c7d-c80e-4d29-b0a5-595b47f6d6c4' and lineup is null; -- The Gauntlet
update public.events set lineup = array['Getdown Services', 'Anthony Szmierek']::text[] where id = '0a3ac46e-02db-4cf5-a474-a4c8b21a7c1e' and lineup is null; -- Getdown Services
update public.events set lineup = array['The F16s']::text[] where id = '32de6261-4fa2-4cd9-aa12-d9590b306857' and lineup is null; -- The F16s - All Dogs Go To Heaven North America '27
update public.events set lineup = array['Shadow of Intent', 'Archspire', 'Disembodied Tyrant', 'Enterprise Earth']::text[] where id = '767c2bd9-05c8-4f02-8332-85bbb62f7d61' and lineup is null; -- Shadow of Intent – Reclaimer 10th Anniversary North American Tour
update public.events set lineup = array['Mei Semones']::text[] where id = '33707ded-7416-4ca9-97d2-935e90abd9d3' and lineup is null; -- Mei Semones
update public.events set lineup = array['Jack White']::text[] where id = 'e4966b78-e4ba-41b9-8385-9f104b4f6c98' and lineup is null; -- Jack White
update public.events set lineup = array['Point North', 'Not Enough Space', 'Royale Lynn']::text[] where id = 'e98df35e-2800-488f-84db-df281d1c8829' and lineup is null; -- Point North
update public.events set lineup = array['Jack White']::text[] where id = 'f42f448f-ea8f-4c78-af86-70492011bbe9' and lineup is null; -- Jack White
update public.events set lineup = array['Mayday Parade', 'Arm''s Length', 'Taylor Acorn']::text[] where id = '450ed5c4-c08d-44c9-b6f1-15628f283c3e' and lineup is null; -- Mayday Parade
update public.events set lineup = array['The Shins']::text[] where id = '702fc9ce-4d6f-46b4-8b5e-5aabcf19d2b6' and lineup is null; -- The Shins
update public.events set lineup = array['Snotty Nose Rez Kids', 'Chloe Star', 'BLXCKPUNKS']::text[] where id = '86b02cb4-95d3-4ca6-8f46-e4d3aa6e1161' and lineup is null; -- Snotty Nose Rez Kids - Daddy's Home Tour
update public.events set lineup = array['Kaitlin Butts', 'Fancy Hagood']::text[] where id = '4f29e820-efc6-4aad-9ea9-8d7543e3f86c' and lineup is null; -- Kaitlin Butts – The Hello, Honky Tonk Tour
update public.events set lineup = array['Faun']::text[] where id = 'a8b71dc6-06b0-4217-aa14-0e4b88eb010b' and lineup is null; -- FAUN – USA & Canada Tour 2027
update public.events set lineup = array['Henge']::text[] where id = '2ad431ac-30d9-4a31-8473-6998bc336ac0' and lineup is null; -- HENGE
update public.events set lineup = array['Of The Trees', 'Chmura', 'Saka', 'Curra']::text[] where id = '7cc7efb8-a635-4f85-a835-f50e0814357c' and lineup is null; -- Of The Trees
update public.events set lineup = array['The Decemberists']::text[] where id = '792a69fc-ad26-4cd4-8f3f-84346f709ca6' and lineup is null; -- The Decemberists
update public.events set lineup = '{}'::text[] where id = 'aa756ac0-4fcb-4e40-89cc-585a6e803c47' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = '50369bce-524e-4ac2-8d03-2c06c2aea845' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = array['The Decemberists']::text[] where id = '4c77967f-7ead-4b28-bbe2-3629d57d2a76' and lineup is null; -- The Decemberists
update public.events set lineup = array['French 79']::text[] where id = 'b9b91e95-a0c8-46ce-9f86-8a36619e1cc5' and lineup is null; -- French 79 - Close to the Giants
update public.events set lineup = '{}'::text[] where id = '01239550-25c2-45f8-8def-bce4e058ebfa' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = array['Magic Luscious Spirit Sounds']::text[] where id = '5983b6ba-46e5-49b1-8781-9f5ee3a3cd34' and lineup is null; -- Magic Luscious Spirit Sounds
update public.events set lineup = array['Tori Kelly', 'Hillari']::text[] where id = '48382835-3b02-492d-aa54-e2a8cb94b22a' and lineup is null; -- Tori Kelly – God Must Really Love Me World Tour
update public.events set lineup = array['Leo Middea']::text[] where id = '66417a2b-422a-4fb3-8e8a-d45a810ef0e2' and lineup is null; -- Leo Middea
update public.events set lineup = array['Midnight Generation']::text[] where id = 'cc83e303-f238-4a6d-927d-d656a74f3fc1' and lineup is null; -- Midnight Generation - Rooted Tour 2027
update public.events set lineup = array['Oregon Symphony', 'David Danzmayr', 'Oregon Repertory Singers']::text[] where id = '9801c8d6-1428-4796-9a8e-cc152c9a5310' and lineup is null; -- Mozart's Mass in C Minor
update public.events set lineup = array['Bored Teachers']::text[] where id = 'c23d83d3-9c63-4cfa-a74f-66a8165e5d22' and lineup is null; -- Bored Teachers: "Is It Friday Yet?!" Comedy Tour
update public.events set lineup = array['Oregon Symphony', 'David Danzmayr', 'Oregon Repertory Singers']::text[] where id = 'c3a3832b-647b-44e4-a996-a96fa24942b5' and lineup is null; -- Mozart's Mass in C Minor
update public.events set lineup = '{}'::text[] where id = '64e208ad-ccfc-4bf0-80f1-6a2c01fa7d37' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = array['Isabeau Waia''u Walker']::text[] where id = 'f9db2f89-31cf-42e9-857c-afcb8b4b18cd' and lineup is null; -- Monthly Open Mic at the Off Beat
update public.events set lineup = '{}'::text[] where id = '9b4d5b43-b77b-4a0d-908b-500ffc50bb66' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = array['Enjambre']::text[] where id = '38501598-215d-4a4f-80b6-e25faef2ed9a' and lineup is null; -- Enjambre – 2027 US / CANADA TOUR
update public.events set lineup = array['Two Door Cinema Club']::text[] where id = '75c26cd2-0c5d-4b42-a879-f4ebcd76dca4' and lineup is null; -- Two Door Cinema Club
update public.events set lineup = '{}'::text[] where id = '4a1a5bb8-60df-4484-853d-11e03d9cdd8b' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = '7c022abf-ca41-46f1-b500-2981b9164772' and lineup is null; -- Magic Luscious Spirit Sounds
update public.events set lineup = array['Greg Ewer', 'Zach Galatis']::text[] where id = '02a462fb-5829-4b2e-aceb-e6ddea3242aa' and lineup is null; -- Jealousy To Collaboration
update public.events set lineup = array['The Limiñanas', 'Native Sun']::text[] where id = '65eedb23-bb39-4d75-ab0e-d42799661616' and lineup is null; -- The Limiñanas with Native Sun
update public.events set lineup = array['Whitney', 'Tyler Ballgame']::text[] where id = '9abccd0c-7d9a-4e96-9611-749444584bef' and lineup is null; -- Whitney: Light Upon The Lake (10th Anniversary Tour) w/ Tyler Ballgame
update public.events set lineup = array['The Hellp']::text[] where id = 'ff6591c5-e96c-4027-9f93-492c8b8df37f' and lineup is null; -- The Hellp
update public.events set lineup = array['Haute & Freddy']::text[] where id = '4fdf69d0-eca7-4744-a752-3144fdecb04b' and lineup is null; -- Haute & Freddy – Bigger Disgrace Tour
update public.events set lineup = array['Josh Johnson']::text[] where id = '1646bd07-1b23-4024-8803-2473cebdf837' and lineup is null; -- Josh Johnson's Comedy Band Camp
update public.events set lineup = array['Oregon Symphony', 'David Danzmayr', 'Simone Porter']::text[] where id = 'c39d9b1f-4fab-4774-af7d-ff24e6c4cbb1' and lineup is null; -- Danzmayr & Porter
update public.events set lineup = array['Gabe Quinn']::text[] where id = '1092c267-0bf0-4d20-92c8-86f58fb79eff' and lineup is null; -- Gabe Quinn
update public.events set lineup = array['Portugal. The Man']::text[] where id = '5ce29882-c37d-4e5a-bf85-1e7732ada9b5' and lineup is null; -- Portugal. The Man
update public.events set lineup = array['Los Tigres Del Norte']::text[] where id = 'ccef8cc2-5615-4c9c-b127-7ecf7683abd3' and lineup is null; -- Los Tigres Del Norte
update public.events set lineup = array['Oregon Symphony', 'David Danzmayr', 'Simone Porter']::text[] where id = 'aaeb93f7-3808-4b93-a5c8-a167a539fe8a' and lineup is null; -- Danzmayr & Porter
update public.events set lineup = '{}'::text[] where id = '100ae6a0-6af5-4d12-949d-d001edf713f7' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = '03bf58ca-7f3d-4735-a023-06f084fee09c' and lineup is null; -- The Gauntlet
update public.events set lineup = array['Listeso String Quartet']::text[] where id = 'ff70dcba-2c1b-4c13-8445-e4acaa4c9c50' and lineup is null; -- Candlelight: Queen vs. ABBA
update public.events set lineup = array['Vlad Holiday']::text[] where id = '42f4ec4a-ac29-4e28-b096-20d939d714f8' and lineup is null; -- Vlad Holiday
update public.events set lineup = array['Isabeau Waia''u Walker']::text[] where id = '673e60ad-634a-48ce-9b71-0a860dfcbe9e' and lineup is null; -- Monthly Open Mic at the Off Beat
update public.events set lineup = '{}'::text[] where id = 'c017f2ac-22ee-497d-9274-5adcdb4ad44c' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = '{}'::text[] where id = 'f3a3e73f-7a66-43e2-921a-d1638dd50357' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = array['A Heartwell Ending']::text[] where id = '7e1ba72b-f7d9-4f4d-8168-db779fd3ac46' and lineup is null; -- A Heartwell Ending
update public.events set lineup = array['Boogie Belgique']::text[] where id = '28fb3d9f-ee63-4eee-a61e-b34892ee966f' and lineup is null; -- Boogie Belgique: Arcade Tour 2027
update public.events set lineup = '{}'::text[] where id = '17924763-8610-4063-a9b8-d54ece362a05' and lineup is null; -- Mosaic Complex - Improv Comedy
update public.events set lineup = '{}'::text[] where id = '3777efd6-075e-4479-8651-827bc0e513d7' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = array['Listeso String Quartet']::text[] where id = 'f29c8c9c-161e-48bf-82d3-568d225093ec' and lineup is null; -- Candlelight: Queen vs. ABBA
update public.events set lineup = '{}'::text[] where id = 'ea687586-2f62-4a03-a63a-075b10efa425' and lineup is null; -- The Gauntlet
update public.events set lineup = '{}'::text[] where id = 'd0a60b15-61dc-4e90-942c-c28d9802209e' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = '{}'::text[] where id = '97bf0b93-f41c-4e55-ad4a-3ba9c3eb8656' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = 'a24d575b-1c30-40bb-866a-ec5f060c315a' and lineup is null; -- LGBTQIA+ Improv Jam!
update public.events set lineup = '{}'::text[] where id = '8d7c6725-f346-4754-851f-e55fb9988762' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = '{}'::text[] where id = 'b594c9f7-9be8-4f38-ad08-3f9ffc474f2b' and lineup is null; -- The Gauntlet
update public.events set lineup = array['Lizzy McAlpine']::text[] where id = 'aef68337-2527-4d35-8181-5e3880ba22a1' and lineup is null; -- Lizzy McAlpine: The Over Country Tour
update public.events set lineup = array['Hum', 'Spotlights', 'The Life & Times']::text[] where id = '02b21ff3-06e8-45ca-99f7-13e7d2fba5dc' and lineup is null; -- HUM
update public.events set lineup = array['Isabeau Waia''u Walker']::text[] where id = '964492ab-a214-4512-98ed-d341e9f1484c' and lineup is null; -- Monthly Open Mic at the Off Beat
update public.events set lineup = '{}'::text[] where id = 'afffb458-492c-4470-9710-036ddc56c2d2' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = '{}'::text[] where id = '7a4742f1-7d31-46ac-819f-327eb95e6b9e' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = '07afa9b1-4450-4756-8fd2-aca5faf4cbc9' and lineup is null; -- Mosaic Complex - Improv Comedy
update public.events set lineup = array['All Time Low', '3OH!3', 'We The Kings']::text[] where id = 'a7071249-7829-4cbe-a4a5-f1c4c9e0efe6' and lineup is null; -- All Time Low
update public.events set lineup = '{}'::text[] where id = '03699cb2-0214-4940-a84f-48b9231fe653' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = '{}'::text[] where id = '54d271a5-73b2-4dda-b2ef-60fefbef89cf' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = '{}'::text[] where id = '4399f8c4-5af2-4efc-a06a-2dfd57712b36' and lineup is null; -- The Gauntlet
update public.events set lineup = array['Remi Wolf', 'Annabelle Dinda']::text[] where id = '9bcd15c9-9f19-4582-907e-2320db85b550' and lineup is null; -- Remi Wolf
update public.events set lineup = array['Carpenter Brut', 'Drab Majesty', 'Sacred Skin']::text[] where id = '1a0b25c8-3aee-4148-b99a-9877cc473567' and lineup is null; -- Carpenter Brut – The End Complete Tour + Drab Majesty & Sacred Skin
update public.events set lineup = array['Oregon Symphony', 'Jules Buckley']::text[] where id = '2edcf3f0-f93b-4b3e-892f-34989079a36e' and lineup is null; -- The Music of Quincy Jones
update public.events set lineup = array['Angus & Julia Stone']::text[] where id = '756806da-f3e9-4103-89b9-302bb3d70acd' and lineup is null; -- Angus & Julia Stone - Karaoke Bar World Tour
update public.events set lineup = '{}'::text[] where id = 'bf24749f-b102-446f-b5fd-ef75ef0383a9' and lineup is null; -- Mosaic Complex - Improv Comedy
update public.events set lineup = array['Hazlett', 'Hunter Metts']::text[] where id = '99c4c572-a58b-4457-a43a-4aa13f1bf250' and lineup is null; -- Hazlett
update public.events set lineup = array['Oregon Symphony']::text[] where id = '55cf6b23-bbd5-434f-b373-7c1ca772bfb2' and lineup is null; -- Harry Potter and the Sorcerer's Stone™ in Concert
update public.events set lineup = '{}'::text[] where id = 'f9a8ac78-af02-460d-bf39-725b690fb1e7' and lineup is null; -- Sunday Comedy Open Mic
update public.events set lineup = array['BUNT.']::text[] where id = 'cf309428-306b-4310-8ede-806d31fbe0f8' and lineup is null; -- BUNT.
update public.events set lineup = array['NW Dance Project']::text[] where id = '6068db11-4d22-43ce-8ae7-62e641cfc80e' and lineup is null; -- Summer
update public.events set lineup = array['Matchbox Twenty', 'The Wallflowers']::text[] where id = 'a7174476-f4d5-421a-984b-fb50282d8327' and lineup is null; -- Matchbox Twenty
update public.events set lineup = array['Oregon Symphony', 'Jun Märkl', 'Jean-Yves Thibaudet']::text[] where id = '6a44af98-a465-44b2-808c-7caf0fa1ac76' and lineup is null; -- Stravinsky's Petrushka
update public.events set lineup = array['NW Dance Project']::text[] where id = '839e15b7-2db3-4f91-827b-7b1b2b189aa4' and lineup is null; -- Summer
update public.events set lineup = array['Oregon Symphony', 'Jun Märkl', 'Jean-Yves Thibaudet']::text[] where id = '3e804cb8-1d05-4223-9f4f-4b95177b91c2' and lineup is null; -- Stravinsky's Petrushka
update public.events set lineup = '{}'::text[] where id = 'cd82c863-909c-476e-a6e6-72a8f8f40c15' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = '{}'::text[] where id = 'ae67300a-b2a7-4244-8e13-025624d6ee24' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = array['Magic Luscious Spirit Sounds']::text[] where id = '00b0430a-8877-4aab-b450-e1847e2639f4' and lineup is null; -- Magic Luscious Spirit Sounds
update public.events set lineup = array['Oregon Symphony', 'Stella Chen', 'David Danzmayr']::text[] where id = '5dc5b42c-9c7c-4b53-af49-f46f5da7f384' and lineup is null; -- Tchaikovsky's Violin Concerto
update public.events set lineup = array['The Airborne Toxic Event']::text[] where id = '188a841f-cb9b-4ca2-9dec-1fb3af96fa5b' and lineup is null; -- The Airborne Toxic Event – The Way Home 20 Year Anniversary Tour
update public.events set lineup = array['Mosca']::text[] where id = 'd991a8a8-4ccb-48f3-9d73-aa9144387445' and lineup is null; -- NSQK Presents: Mosca
update public.events set lineup = array['Uncle Strut']::text[] where id = 'a2908a40-fbf1-4eb5-b019-57b2ff2b22c5' and lineup is null; -- Uncle Strut
update public.events set lineup = '{}'::text[] where id = '38c974b4-7e56-4652-8515-23a91ba006f6' and lineup is null; -- LGBTQIA+ Improv Jam!
update public.events set lineup = '{}'::text[] where id = '1a57f9c9-93e3-4958-9891-b437b387039c' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = '{}'::text[] where id = '8c41f690-2026-443f-9616-01a33242d117' and lineup is null; -- The Gauntlet
update public.events set lineup = '{}'::text[] where id = '94874dd8-d300-49f5-9d2d-9318d7873488' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = '{}'::text[] where id = 'cab74d05-37b4-4284-bba8-90dedf98872c' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = 'af24f788-6c6d-44c7-b6dc-6f747c8ce4cd' and lineup is null; -- LGBTQIA+ Improv Jam!
update public.events set lineup = '{}'::text[] where id = '5090dc81-f965-465f-9aba-5dee4bdd8e4a' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = array['Listeso String Quartet']::text[] where id = 'a204b25a-51a1-4a39-8846-c5540046151d' and lineup is null; -- Candlelight: Queen vs. ABBA
update public.events set lineup = '{}'::text[] where id = '3f6285fb-a12f-4960-9b63-6bbae86199e7' and lineup is null; -- The Gauntlet
update public.events set lineup = array['Leon Bridges', 'Kokoroko']::text[] where id = 'c1efea76-36c9-4e62-b3cb-6dfe06f4ed78' and lineup is null; -- Leon Bridges
update public.events set lineup = array['Leon Bridges', 'Kokoroko']::text[] where id = '177501f4-ff3e-4c57-85a3-9b090d06a5b4' and lineup is null; -- Leon Bridges Presents The Happiness Anytime Tour
update public.events set lineup = array['Joe Russo''s Almost Dead']::text[] where id = '7da65b55-a133-4b63-adb0-6a6576b39eed' and lineup is null; -- Joe Russo's Almost Dead
update public.events set lineup = array['Isabeau Waia''u Walker']::text[] where id = '71586212-4fa5-4782-9796-db2bd5fab226' and lineup is null; -- Monthly Open Mic at the Off Beat
update public.events set lineup = '{}'::text[] where id = '5e2bf8e0-b039-42d5-ab29-31d88c119f64' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = array['Death Cab for Cutie']::text[] where id = '461f5a90-44b6-420f-888f-93b86b50131d' and lineup is null; -- Death Cab for Cutie – I Built You A Tower Tour
update public.events set lineup = '{}'::text[] where id = 'a5c616f9-16ae-4d54-a210-4cc54f69c178' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = array['King Gizzard & The Lizard Wizard']::text[] where id = '96307b87-239a-4f5d-98ef-fe05749ee5a5' and lineup is null; -- King Gizzard & The Lizard Wizard
update public.events set lineup = array['The Red Clay Strays', 'St. Paul & The Broken Bones']::text[] where id = '009a6e3f-fa73-4b51-8b8e-8e88a385daba' and lineup is null; -- The Red Clay Strays - Grateful Tour
update public.events set lineup = array['The Red Clay Strays', 'St. Paul & The Broken Bones']::text[] where id = 'eca03f91-a49e-4107-b3a3-69af08ac5f0f' and lineup is null; -- The Red Clay Strays Saturday Show
update public.events set lineup = '{}'::text[] where id = 'f4ba8d9b-5deb-4144-ae76-c845aec3b720' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = '{}'::text[] where id = '4ef8ff73-0c68-4612-93b2-0758cefe654e' and lineup is null; -- The Gauntlet
update public.events set lineup = '{}'::text[] where id = '90a458f8-277c-4b34-9c75-a8c13d089bff' and lineup is null; -- Mosaic Complex - Improv Comedy
update public.events set lineup = array['Listeso String Quartet']::text[] where id = 'a0308699-dcb3-4f47-9d9a-b8fb743fdaf1' and lineup is null; -- Candlelight: Queen vs. ABBA
update public.events set lineup = '{}'::text[] where id = 'c83a91de-d73d-4ce3-93a7-0cd2495e6997' and lineup is null; -- Sunday School: Indie Improv Team Showcase
update public.events set lineup = array['Sienna Spiro']::text[] where id = '8746ffa5-c0b3-4e75-aecb-d25adf31aa10' and lineup is null; -- Sienna Spiro
update public.events set lineup = '{}'::text[] where id = '8c754888-03f1-4ebd-9fbd-d0b9dcb0dc59' and lineup is null; -- Curious Comedy Open Mic
update public.events set lineup = '{}'::text[] where id = 'da580f8a-a612-46b5-8366-a32cb2597235' and lineup is null; -- LGBTQIA+ Improv Jam!
update public.events set lineup = '{}'::text[] where id = '519ec32a-d465-42ff-be2e-44042d1b059d' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = array['Isabeau Waia''u Walker']::text[] where id = '88a65665-a123-4e94-8266-6a7b64a19806' and lineup is null; -- Monthly Open Mic at the Off Beat
update public.events set lineup = '{}'::text[] where id = '2cbb1a3a-e36d-4b20-a31a-7a0a992cead2' and lineup is null; -- Mosaic Complex - Improv Comedy
update public.events set lineup = '{}'::text[] where id = '7d9301be-186c-48ad-a0d7-deaf3a10972b' and lineup is null; -- Game Face Short Form Improv Jam
update public.events set lineup = '{}'::text[] where id = '22fd6a91-5fee-4469-8dfb-36b7faa88e8b' and lineup is null; -- LGBTQIA+ Improv Jam!
update public.events set lineup = array['Isabeau Waia''u Walker']::text[] where id = '535bcdd0-72a9-4e69-9c1d-aca268d875fe' and lineup is null; -- Monthly Open Mic at the Off Beat
update public.events set lineup = array['The Forty Drop Few', 'Andrew Oliver']::text[] where id = '2d5e9695-325a-4ec7-83d2-945ae476fa44' and lineup is null; -- The Forty Drop Few with Andrew Oliver
update public.events set lineup = '{}'::text[] where id = '9b66e807-8681-451e-ae43-bf375a08e76d' and lineup is null; -- Debut Fundraiser Show for Worship Through It Artists Troupe
update public.events set lineup = array['Tamarack!', 'Pauses', 'Burner Phone', 'Skrdycat']::text[] where id = '33a1a46e-09e0-4fbd-b7b6-f3570378f424' and lineup is null; -- Tamarack! (on tour from Alaska) with Pauses, Burner Phone, and Skrdyca
update public.events set lineup = array['Nathan Earle', 'gardentender', 'John Silliman Dodge']::text[] where id = '3caae7e5-eae9-4896-bb63-9998d4ca09a1' and lineup is null; -- Be Part of the Heart - Artichoke Community Music's Fall Fundraiser
update public.events set lineup = array['Self Exit', 'Handheld Simpleton', 'No Passage', 'Kuma', 'Offerings', 'N//A']::text[] where id = '5286a922-5fdb-424b-bd9e-157b85ca9d6f' and lineup is null; -- Dissonance
update public.events set lineup = array['Combine', 'Heisty', 'Barbd', 'Aftrs']::text[] where id = '7d3fc6de-566a-4d4b-a4d0-815832b0398f' and lineup is null; -- Tunnel Vision featuring Combine
update public.events set lineup = array['Isabeau Waia''u Walker']::text[] where id = '16567c06-8af5-48ea-83b7-8313f9291a5f' and lineup is null; -- Monthly Open Mic at the Off Beat
update public.events set lineup = '{}'::text[] where id = 'ae104a6b-cdf8-4c54-a3f6-71c765233412' and lineup is null; -- Tabor Dance At The Den
