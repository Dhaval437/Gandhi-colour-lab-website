export const studio = {
  phone: '+91 86864 67575',
  email: 'gclphaltan@gmail.com',
  address: 'Shree Complex, Narali Baug, Phaltan, Satara, Maharashtra 415523',
  map: 'https://www.google.com/maps/search/?api=1&query=Gandhi+Colour+Lab+Shree+Complex+Narali+Baug+Phaltan+415523'
};

export const services = [
  {
    id:'photo', title:'Photography & fine art', short:'Photography & framing',
    intro:'Bring in a family photograph for restoration, or choose a print and frame for a favourite image.',
    items:['Noritsu silver-halide prints', 'Passport photos', 'Retouching & restoration', 'Fine-art canvas', 'Custom frames & mounts'],
    tip:'Bring the original print or the highest-resolution file you have, along with your preferred finished size.',
    example:'butterfly-artwork', image:'work-framed-art.webp', alt:'The finished butterfly artwork in a dark frame on a marble wall.'
  },
  {
    id:'print', title:'Commercial printing', short:'Commercial print',
    intro:'Choose the paper, format and finish for a single invitation or a full set of company stationery.',
    items:['Business & visiting cards', 'Brochures & leaflets', 'Invitations & envelopes', 'Document printing', 'Self-inking stamps', 'Hot & cold lamination', 'UV coatings'],
    tip:'Tell us the finished size, the number of copies and whether you need single- or double-sided printing.',
    example:'peacock-stationery', image:'print-card-samples.webp', alt:'An open sample book of printed business cards on a green cutting mat.'
  },
  {
    id:'signage', title:'Signage & graphics', short:'Signage & graphics',
    intro:'Plan a shopfront, a backlit factory sign or a graphic that wraps around an entire room.',
    items:['Acrylic light boards', 'Dimensional letters', 'Flex banners & exhibition stands', 'Wall & floor graphics', 'Vehicle graphics', 'Reflective vinyl', 'Stickers & one-way vision film', 'UV flatbed printing'],
    tip:'Send a photograph of the location and its width and height. Let us know how far away the sign needs to be read.',
    example:'industrial-sign', image:'industry-detail-cummins-environment.webp', alt:'A large landscape graphic installed at the Cummins site in Phaltan.'
  },
  {
    id:'technical', title:'Technical printing & scanning', short:'Plans & scanning',
    intro:'Bring a rolled plan to the counter for scanning, or send a drawing file for a full-size print.',
    items:['AutoCAD drawings', 'Engineering plans', 'Maps', 'Large-format copies', 'Colour & monochrome scanning'],
    tip:'Include the sheet size, scale and revision number so your team can work from the correct drawing.',
    image:'rkc-large-format-printing.webp', alt:'The wide-format printer in the Phaltan workshop.'
  },
  {
    id:'laser', title:'CNC & laser work', short:'CNC & laser work',
    intro:'We cut, shape and engrave wood and acrylic, and mark metal plates with lettering, codes or serial numbers.',
    items:['CNC routing', 'Wood & door carving', 'Acrylic cutting & bending', 'Laser engraving', 'Fibre laser marking', 'Nameplates & metal labels'],
    tip:'Share a dimensioned sketch, a material preference and the exact lettering. A spreadsheet works well for numbered sets.',
    example:'floral-nameplate', image:'craft-nameplate.webp', alt:'Floral lettering and a white border cut to fit a dark oval nameplate.'
  },
  {
    id:'gifts', title:'Personalised merchandise', short:'Gifts & merchandise',
    intro:'Put a photograph, illustration or company identity on a keepsake, a gift set or merchandise for a team.',
    items:['Photo mugs', 'Printed T-shirts', 'Sublimation printing', 'Promotional gifts', 'Branded merchandise', 'Tabletop cut-outs'],
    tip:'Tell us the quantity and which names, sizes or images change from one piece to the next.',
    example:'ganesh-procession', image:'ganesh-procession-standees.webp', alt:'Printed tabletop figures of Ganesh and the musicians in a procession.'
  },
  {
    id:'3d', title:'3D printing', short:'3D printing',
    intro:'Turn a reference image or an existing 3D file into a model, a hand-painted miniature or a display piece.',
    items:['Custom objects', 'Display models', 'Figurines & miniatures', 'Hand-painted finishes'],
    tip:'Send a reference or 3D file, your preferred height and the number of pieces. A photo of the display space helps us plan the scale.',
    example:'warkari-miniatures', image:'heritage-figures-copper.webp', alt:'Copper-finished figures from the studio’s 3D printing collection.'
  },
  {
    id:'ai', title:'AI & workflow automation', short:'AI & automation',
    intro:'We design workflows for businesses and organisations. Start with an everyday job your team repeats, then decide where a person needs to review the result.',
    items:['Enquiry follow-up', 'Data entry from forms & documents', 'Spreadsheet updates', 'Reports', 'Staff approvals'],
    tip:'Describe a task, the tools you use and who checks the work. A sample with private details removed is enough for a first conversation.'
  }
];

export const applications = [
  ['Entrances & pylons','An illuminated sign identifies the plant from the road. A bilingual pylon gives visitors the full name and address at the gate.','industrial-sign'],
  ['Walls & wayfinding','A corridor graphic has to read around door frames, corners and switches. A straight-on photograph helps us plan where each word and image should fall.','destination-zero'],
  ['Equipment identification','For a series of engraved labels, supply the approved text in a table with one line per plate. Include dimensions, quantities and any codes that vary.','industrial-panel-labels'],
  ['Outdoor displays','An approach photograph helps us set the scale of a roadside message. Share the available panel size and the direction people will be travelling.','rkc-bridge-sign']
];

export const workflows = [
  {
    name:'Enquiries',
    source:'“Could you quote for 120 nameplates by Friday? We’ll send the dimensions tomorrow.”',
    task:'Prepare a quote for 120 nameplates',
    review:'Ask for the dimensions and material before confirming the price or delivery date.',
    action:'The sales team reviews the draft reply and sets a reminder to follow up.'
  },
  {
    name:'Documents',
    source:'“Delivery note 0318. Received 48 acrylic sheets. The order was for 50.”',
    task:'Record 48 sheets against order 0318',
    review:'Flag the two missing sheets and attach the delivery note to the record.',
    action:'The receiving team checks the count before updating the stock sheet.'
  },
  {
    name:'Meeting notes',
    source:'“Meera will share the revised drawing with the site team on Thursday.”',
    task:'Share the revised drawing',
    review:'Assign the draft task to Meera, with Thursday as the proposed due date.',
    action:'The meeting lead checks the date and owner before creating the task.'
  }
];
