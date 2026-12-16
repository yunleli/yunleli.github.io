// Photographs go in assets/images. A photo can belong to more than one album.
const nightRide = {
  photo: "night-ride.jpg", title: "Night ride",
  alt: "Yunle on a white road bike under a row of streetlights and red lanterns at night.",
  note: "Red lanterns up ahead, a whole stretch of road lit up, and my shadow trying to overtake me on the left."
};
const yunle = {
  introduction: "I ride bikes, fix them, and occasionally build things that nod back.",
  profile: {
    portrait: "yunle.jpg",
    paragraphs: [
      "I’m Yunle, a high school student from Xi’an. If we ever go for a ride together and your gears start skipping, I’ll probably ask if I can take a look.",
      "I pay attention to little things people do, too. Like the way someone nods when they spot a friend across the room. Try doing that nod very, very slowly. Feels different, right?",
      "I spent a surprising amount of time getting that little nod just right for a mechanical cat I made. Her name’s Anne, and she’s small enough to sit on my desk."
    ]
  },
  cover: [
    { index: 0, caption: "Feedback" },
    { index: 1, caption: "The House" },
    { index: 2, caption: "The Pool" }
  ],
  activities: [
    {
      scene: "On two wheels", title: "Where’s that click coming from?",
      photos: [nightRide],
      text: "I started with Park Tool guides and the gears on my own bike. Now I help other riders by the side of the road, too. You know that little click, click, click with every turn of the pedals? So satisfying when it finally stops."
    },
    {
      scene: "DreamBuild", title: "Let’s make something",
      photos: [],
      text: "I helped start DreamBuild so kids in rural communities could try building things themselves. I like the part of a workshop when you can put down the instructions and see what happens if you change one little thing."
    },
    {
      scene: "Between robot matches", title: "Wait, what did we change?",
      photos: [],
      text: "On our VEX team, I helped get the robot working again between matches. I also wrote down what we’d tried. It’s surprisingly easy to forget which version of your own robot you’re looking at."
    },
    {
      scene: "At school", title: "Draw me a bad day",
      photos: [],
      text: "What would a map of your worries look like? I organized a workshop with our sociology club where we drew lines from the things stressing us out to the feelings that came with them. What would you put in the middle?"
    },
    {
      scene: "At my workbench", title: "Follow a petal",
      photos: [], project: "exhale",
      text: "I built a hands-on lesson around a flower lamp I made. Here’s the puzzle. You slide one ring and all six petals open. Can you follow the movement from your fingers to the tip of a single petal?"
    },
    {
      scene: "Behind the scenes", title: "A flower worth writing about",
      photos: [],
      text: "This one’s a real flower. I helped edit a series of posts about protecting the Tianshan snow lotus. How do you get someone who’s never seen this plant to care about it? That was the fun part of editing."
    },
    // Entries appear in the timeline when both title and text are present.
  ],
  projects: [
    {
      title: "Feedback", category: "Installation art",
      teaser: "How can the same place make you want to stay and pull away?",
      images: [
        ["feedback.webp","A small iron house with a glowing pink window overlooks a blue pool."],
        ["house.webp","Pink branches tangle with dark chains on the roof."],
        ["pool.webp","A miniature rocking horse sits under two street lamps in the pool."],
        ["branches.webp","Bare branches curve around the glowing doorway."],
        ["light.webp","The pink window seen through the branches."],
        ["stones.webp","A stream of colored stones spills from the doorway."],
        ["water.webp","Light catches the glittering surface of the water."]
      ],
      paragraphs: [
        "I started with a question about growing up. When home is where you feel loved and where you get hurt, how do you make sense of both feelings?",
        "I built a little iron house, wound chains around its roof, and gave it a window that glows pink. A stream of colored stones spills out of the doorway. Follow it and you’ll find a rocking horse in a pool of blue.",
        "I put cold, hard metal next to soft materials because I wanted you to feel that push and pull. You might want to get closer to the light even as the chains make you hesitate.",
        "The Chinese title describes care flowing back from one generation to another. I wanted to leave room for a teenager to understand their own hurt, find some peace with it, and look at their family again. What would change if both generations could do that for each other?"
      ],
      materials: "Iron sheet, foam, branches, mirror paper, resin, paint, and colored light."
    },
    {
      title: "Exhale", category: "A flower lamp",
      teaser: "One sliding ring, six petals, and a little light.",
      id: "exhale",
      diagrams: [
        ["exhale-model.webp", "The assembled Exhale lamp with six pink petals around a golden light."],
        ["exhale-parts.webp", "The six petals, base, moving ring, and other parts laid out for printing."]
      ],
      // Locations on the original assembly and parts sheets, measured in pixels.
      bounds: [[394,342,1057,1223], [380,379,1088,1088]],
      details: [
        { label: "Sliding ring", points: [[707,896],[730,923]], note: "Pull the orange ring down the stem to open the flower. Slide it back up to close it." },
        { label: "Link arms", points: [[869,739],[1038,596]], note: "Six little arms carry that movement from the ring to the petals, one arm per petal." },
        { label: "Petals", points: [[740,453],[721,485]], note: "Each pink petal turns on a tiny hinge. All six share the same ring, so they open together." }
      ],
      paragraphs: [
        "I wanted to make a flower bloom with one movement. As the orange ring slides down the stem, all six petals open together.",
        "I designed and 3D-printed the moving parts. The fun bit is watching the tips of the petals travel so far when your hand barely moves."
      ],
      credit: "Made with guidance from Professor Fumin Wang at Xi’an Jiaotong University."
    },
    {
      title: "Anne", category: "A desk companion",
      teaser: "How long should a friendly nod last?",
      id: "anne",
      diagrams: [
        ["anne-model.webp", "A model of Anne, a little orange cat on a blue base with a hand crank."],
        ["anne-parts.webp", "Anne’s ears, head, body, tail, and moving parts laid out for printing."]
      ],
      bounds: [[340,600,1029,1229], [377,424,1075,1046]],
      details: [
        { label: "Hand crank", points: [[973,978],[1034,751]], note: "It all starts with the blue handle. One turn sets both her head and her tail in motion." },
        { label: "A little nod", points: [[614,783],[906,601]], note: "A cam inside turns a spin into a nod. The slower you turn the handle, the longer she takes to say hi." },
        { label: "Tail", points: [[897,884],[547,605]], note: "A link connects her tail to the same crank. Look for the tiny hole near the base of the curved orange piece." }
      ],
      paragraphs: [
        "Anne is a mechanical cat small enough to sit on a desk. Turn the little crank and she nods and wags her tail. I wanted to see how much personality I could give her with just those two gestures.",
        "Once I’d 3D-printed her, I kept changing how far she dipped her head and how long she took to come back up. There’s a very fine line between a friendly hello and a sleepy cat."
      ],
      credit: "Made with guidance from Professor Fumin Wang at Xi’an Jiaotong University."
    }
  ],
  lifeIntro: "That’s me in white. How come I’m the one on a bike and the trees look like they’re going faster?",
  diary: [
    nightRide,
  ]
};
