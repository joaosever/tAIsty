/*
  tAIsty DATA: the file you edit most.

  1) FILE LOCATIONS (config below)
     videos/<id>.mp4        the 24 authentic videos (e.g. videos/111.mp4)
     thumbs/<id>.jpg        optional preview picture for each video (e.g. thumbs/111.jpg)
     images/tags/<category>-<tag>.svg   the cute vector for each tag (e.g. images/tags/caloric-high.svg; .png also works)
     The dataset zip is built in the visitor's browser from the videos folder, so no zip file is needed.
     Large files: Cloudflare Pages accepts files up to 25 MB each, so every single video must be under 25 MB.
     If you would rather host a ready-made zip elsewhere (Zenodo, Hugging Face, OSF...), paste its web address into datasetUrl.

  2) THE TAGS OF EACH VIDEO (the "videos" list at the bottom)
     Each video is one line. Fill in one value per category, or leave '' when the tag does not apply.
     Allowed values:
       caloric      high | low
       cultural     nonwestern | universal | western
       temperature  cold | hot                       (very cold / very hot)
       locale       indoor | prep | outdoor          (indoor space / prepping space / outdoor space)
       modality     cooking | pov | one | two        (cooking-preparation / eating POV / one person / two people)
       origin       processed | whole
       health       healthy | indulgent
       taste        bitter | salty | sour | spicy | sweet
       texture      creamy | crunchy
       unpleasant   yes
       color        red | green | colorful | colorless | other
       hold         handheld | utensils
     The tag pages, the video pages and the CSV are all built from these lines.
     Open the page with the browser console (F12) after saving: it warns if a tag count
     does not match the numbers in the categories below.

  3) COLOURS
     Each tag has its own colour in the "categories" list. Change any of them freely
     (hex codes, or a CSS gradient). Keep them light so the dark text stays readable.
*/
window.TAISTY = {
  config: {
    videoDir: 'videos/',
    thumbDir: 'thumbs/',
    tagArtDir: 'images/tags/',
    datasetUrl: '',   // leave empty: the page builds the zip from the videos folder. Or paste an external address (Zenodo, OSF...) to link there instead.
    datasetFileName: 'tAIsty_dataset.zip'
  },

  /* The categories and sub-categories. "count" is the number of videos that carry the tag. */
  categories: [
    { id: 'caloric', name: 'Caloric density', tags: [
      { key: 'high', name: 'High', count: 9, color: '#FFB84D' },
      { key: 'low', name: 'Low', count: 15, color: '#FFE08A' }
    ]},
    { id: 'cultural', name: 'Cultural origin', tags: [
      { key: 'nonwestern', name: 'Non-Western', count: 6, color: '#B79CFF' },
      { key: 'universal', name: 'Universal', count: 14, color: '#D3C4FF' },
      { key: 'western', name: 'Western', count: 4, color: '#EADFFF' }
    ]},
    { id: 'temperature', name: 'Distinct temperature', tags: [
      { key: 'cold', name: 'Very cold', count: 1, color: '#9EDCFF' },
      { key: 'hot', name: 'Very hot', count: 1, color: '#FF9B7A' }
    ]},
    { id: 'locale', name: 'Eating locale', tags: [
      { key: 'indoor', name: 'Indoor space', count: 17, color: '#7EDDA0' },
      { key: 'prep', name: 'Prepping space', count: 4, color: '#A7EBB9' },
      { key: 'outdoor', name: 'Outdoor space', count: 3, color: '#CDF5D6' }
    ]},
    { id: 'modality', name: 'Eating modality', tags: [
      { key: 'cooking', name: 'Cooking / Preparation', count: 4, color: '#FF8FB8' },
      { key: 'pov', name: 'Eating POV', count: 3, color: '#FFA9C9' },
      { key: 'one', name: 'One person', count: 14, color: '#FFC2D9' },
      { key: 'two', name: 'Two people', count: 3, color: '#FFD8E6' }
    ]},
    { id: 'origin', name: 'Food origin', tags: [
      { key: 'processed', name: 'Processed', count: 13, color: '#7FDAD0' },
      { key: 'whole', name: 'Whole', count: 11, color: '#B2EEE8' }
    ]},
    { id: 'health', name: 'Health frame', tags: [
      { key: 'healthy', name: 'Healthy', count: 15, color: '#C3EE72' },
      { key: 'indulgent', name: 'Overindulgent', count: 9, color: '#FFAE6B' }
    ]},
    { id: 'taste', name: 'Main taste', tags: [
      { key: 'bitter', name: 'Bitter', count: 1, color: '#B9CC84' },
      { key: 'salty', name: 'Salty/savory', count: 9, color: '#FFE066' },
      { key: 'sour', name: 'Sour', count: 2, color: '#DDF55E' },
      { key: 'spicy', name: 'Spicy', count: 1, color: '#FF7F6E' },
      { key: 'sweet', name: 'Sweet', count: 11, color: '#FFA6D0' }
    ]},
    { id: 'texture', name: 'Main texture', tags: [
      { key: 'creamy', name: 'Creamy', count: 1, color: '#FFF0C9' },
      { key: 'crunchy', name: 'Crunchy', count: 5, color: '#F2C48A' }
    ]},
    { id: 'unpleasant', name: 'Unpleasant/Disgusting food', tags: [
      { key: 'yes', name: 'Unpleasant / Disgusting', count: 2, color: '#B4D687' }
    ]},
    { id: 'color', name: 'Color', tags: [
      { key: 'red', name: 'Predominantly red', count: 4, color: '#FF8585' },
      { key: 'green', name: 'Predominantly green/blue', count: 1, color: '#6FD3E8' },
      { key: 'colorful', name: 'Particularly colorful', count: 5, color: 'linear-gradient(120deg,#FFB3BA,#FFDFA8,#FFFFB0,#B8F5C4,#B3DFFF,#DCC6FF)' },
      { key: 'colorless', name: 'Particularly colorless', count: 2, color: '#E3E3E3' },
      { key: 'other', name: 'Other', count: 12, color: '#F6EAD2' }
    ]},
    { id: 'hold', name: 'Hand-held vs. utensils', tags: [
      { key: 'handheld', name: 'Handheld', count: 14, color: '#FFD1B0' },
      { key: 'utensils', name: 'Utensils', count: 7, color: '#AEBEFF' }
    ]}
  ],

  /*
    The 24 authentic videos. The ids are the video numbers used in the thesis.
    Optional fields: file: 'other-name.mp4' (if the file is not called <id>.mp4)
                     credit: 'Channel name, link' (shown on the video page)
    Example of a filled line:
      { id: '111', caloric: 'low', cultural: 'universal', temperature: '', locale: 'indoor', modality: 'one',
        origin: 'whole', health: 'healthy', taste: 'sweet', texture: '', unpleasant: '', color: 'colorful', hold: 'handheld' },
  */
  videos: [
    { id: '111', title: 'Guiness cake with frosting', caloric: 'high', cultural: 'western', temperature: '', locale: 'prep', modality: 'cooking', origin: 'processed', health: 'indulgent', taste: 'sweet', texture: '', unpleasant: '', color: 'other', hold: '' },
    { id: '130', title: 'Croissant with chocolate dipping', caloric: 'high', cultural: 'western', temperature: '', locale: 'indoor', modality: 'one', origin: 'processed', health: 'indulgent', taste: 'sweet', texture: 'crunchy', unpleasant: '', color: 'other', hold: 'handheld' },
    { id: '164', title: 'Nachos with cheese dipping', caloric: 'high', cultural: 'nonwestern', temperature: '', locale: 'indoor', modality: 'one', origin: 'processed', health: 'indulgent', taste: 'salty', texture: 'crunchy', unpleasant: '', color: 'other', hold: 'handheld' },
    { id: '175', title: 'POV: Ono hawaian BBQ', caloric: 'low', cultural: 'nonwestern', temperature: '', locale: 'outdoor', modality: 'pov', origin: 'whole', health: 'healthy', taste: 'salty', texture: '', unpleasant: '', color: 'other', hold: 'utensils' },
    { id: '205', title: 'Multicolored bellpeppers', caloric: 'low', cultural: 'universal', temperature: '', locale: 'indoor', modality: 'one', origin: 'whole', health: 'healthy', taste: 'salty', texture: 'crunchy', unpleasant: '', color: 'red', hold: 'handheld' },
    { id: '222', title: 'Couple: Birthday cakes', caloric: 'high', cultural: 'universal', temperature: '', locale: 'indoor', modality: 'two', origin: 'processed', health: 'indulgent', taste: 'sweet', texture: '', unpleasant: '', color: 'other', hold: 'utensils' },
    { id: '227', title: 'Whole lime', caloric: 'low', cultural: 'universal', temperature: '', locale: 'indoor', modality: 'one', origin: 'whole', health: 'healthy', taste: 'bitter', texture: '', unpleasant: 'yes', color: 'other', hold: 'handheld' },
    { id: '231', title: 'Hot chocolate', caloric: 'high', cultural: 'universal', temperature: 'hot', locale: 'prep', modality: 'cooking', origin: 'processed', health: 'indulgent', taste: 'sweet', texture: '', unpleasant: '', color: 'other', hold: '' },
    { id: '245', title: 'Jam crackers', caloric: 'low', cultural: 'universal', temperature: '', locale: 'indoor', modality: 'one', origin: 'processed', health: 'healthy', taste: 'sweet', texture: '', unpleasant: '', color: 'colorful', hold: 'handheld' },
    { id: '307', title: 'POV: BigMac©', caloric: 'high', cultural: 'western', temperature: '', locale: 'outdoor', modality: 'pov', origin: 'processed', health: 'healthy', taste: 'salty', texture: '', unpleasant: '', color: 'colorless', hold: 'handheld' },
    { id: '313', title: 'Couple: Drangonfruit and grapes', caloric: 'low', cultural: 'universal', temperature: '', locale: 'indoor', modality: 'two', origin: 'whole', health: 'healthy', taste: 'sweet', texture: '', unpleasant: '', color: 'colorful', hold: 'utensils' },
    { id: '332', title: 'Raw onions', caloric: 'low', cultural: 'universal', temperature: '', locale: 'indoor', modality: 'one', origin: 'whole', health: 'healthy', taste: 'sour', texture: '', unpleasant: 'yes', color: 'other', hold: 'handheld' },
    { id: '396', title: 'Watermelon', caloric: 'low', cultural: 'universal', temperature: '', locale: 'indoor', modality: 'one', origin: 'whole', health: 'indulgent', taste: 'sweet', texture: '', unpleasant: '', color: 'red', hold: 'handheld' },
    { id: '402', title: 'Fruit platter', caloric: 'low', cultural: 'universal', temperature: '', locale: 'indoor', modality: 'one', origin: 'whole', health: 'indulgent', taste: 'sweet', texture: '', unpleasant: '', color: 'colorful', hold: 'handheld' },
    { id: '405', title: 'Whole lemons', caloric: 'low', cultural: 'universal', temperature: '', locale: 'indoor', modality: 'one', origin: 'processed', health: 'healthy', taste: 'salty', texture: '', unpleasant: '', color: 'other', hold: 'handheld' },
    { id: '506', title: 'Vanilla dumplings', caloric: 'high', cultural: 'nonwestern', temperature: '', locale: 'indoor', modality: 'one', origin: 'processed', health: 'indulgent', taste: 'sweet', texture: 'creamy', unpleasant: '', color: 'other', hold: 'utensils' },
    { id: '520', title: 'Preparing: Guacamole', caloric: 'low', cultural: 'nonwestern', temperature: '', locale: 'prep', modality: 'cooking', origin: 'whole', health: 'healthy', taste: 'salty', texture: '', unpleasant: '', color: 'colorful', hold: '' },
    { id: '542', title: 'Multicolored Gellatine', caloric: 'low', cultural: 'universal', temperature: '', locale: 'indoor', modality: 'one', origin: 'processed', health: 'healthy', taste: 'sweet', texture: '', unpleasant: '', color: 'other', hold: 'utensils' },
    { id: '592', title: 'Spicy BBQ wings with yogurt dipping and vegetable sticks', caloric: 'low', cultural: 'western', temperature: '', locale: 'indoor', modality: 'one', origin: 'processed', health: 'healthy', taste: 'spicy', texture: '', unpleasant: '', color: 'red', hold: 'handheld' },
    { id: '601', title: 'Whole carrot', caloric: 'low', cultural: 'universal', temperature: '', locale: 'indoor', modality: 'one', origin: 'whole', health: 'healthy', taste: 'salty', texture: 'crunchy', unpleasant: '', color: 'other', hold: 'handheld' },
    { id: '665', title: 'Pickles', caloric: 'low', cultural: 'universal', temperature: '', locale: 'indoor', modality: 'one', origin: 'whole', health: 'healthy', taste: 'sour', texture: 'crunchy', unpleasant: '', color: 'green', hold: 'handheld' },
    { id: '684', title: 'POV: Taco Bell©', caloric: 'low', cultural: 'nonwestern', temperature: '', locale: 'indoor', modality: 'pov', origin: 'processed', health: 'healthy', taste: 'salty', texture: '', unpleasant: '', color: 'colorless', hold: 'handheld' },
    { id: '776', title: 'Couple: Buffet in Ubud', caloric: 'high', cultural: 'nonwestern', temperature: '', locale: 'outdoor', modality: 'two', origin: 'whole', health: 'indulgent', taste: 'salty', texture: '', unpleasant: '', color: 'colorful', hold: 'utensils' },
    { id: '926', title: 'Preparing: Bloody Mary', caloric: 'high', cultural: 'universal', temperature: 'cold', locale: 'prep', modality: 'cooking', origin: 'processed', health: 'healthy', taste: 'sweet', texture: '', unpleasant: '', color: 'red', hold: 'utensils' }
  ]
};
