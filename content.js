// Photographs go in assets/images.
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
  rideIntro: "That’s me in white. How come I’m the one on a bike and the trees look like they’re going faster?",
  rides: [
    nightRide,
    { photo:"", title:"On the road", alt:"", note:"" },
    { photo:"", title:"Along the way", alt:"", note:"" },
    { photo:"", title:"A roadside fix", alt:"", note:"" }
  ],
  robotics: [
    {
      photo:"vex-151.webp", title:"The handoff",
      alt:"Team 666X’s side view of the first ring intake, showing the wheels and chain.",
      summary:"We built a second row of rubber wheels to catch the ring halfway up.",
      note:"The front wheels pressed down too hard on the ring. The heavy U-shaped bracket holding the axle was part of the problem. We swapped it for a lighter L-shaped aluminum piece, cut holes in two PVC plates to fit a bearing, and ran the axle through it. With less weight on the ring, the front wheels spun more freely."
    },
    {
      photo:"vex-161.webp", title:"A missed grip",
      alt:"A handwritten test note about the tilted ring and the fixed position of the upper wheels.",
      summary:"We added a side guide. The ring stayed on course and still got stuck.",
      note:"This is the page where I wrote down why the guide fell short. The upper wheels were bolted in one position. If a ring tipped even slightly, a gap opened up between the rubber and the ring. The wheels could keep spinning while the ring sat still."
    },
    {
      photo:"vex-152.webp", title:"Room to move",
      alt:"Front view of the second intake design, with the path of the ring between the wheels.",
      summary:"What if the upper wheels could move to meet a tilted ring?",
      note:"In this front view, look at the space between the two upper wheels. We proposed a way to change that gap with a small motor and a geared linkage. The test I’d want to run is to feed the same ring in flat, then at an angle, and watch when the upper wheels start to grip."
    }
  ],
  drawings: [
    {
      photo:"vex-51.webp", title:"The whole robot",
      alt:"A three-quarter pencil drawing of our second robot, with a sloping intake and a rectangular chassis.",
      summary:"Start at the front roller and follow the diagonal up through the frame.",
      note:"Page 51 · Our second robot. Try covering the top half of my drawing. The base looks like a simple rectangle. Uncover the rest and you can see how much machinery has to fit above it, with a clear path left for the rings."
    },
    {
      photo:"vex-153.webp", title:"Link by link",
      alt:"My drawing of the intake chain passing around two sprockets.",
      summary:"A whole page for the part I could barely fit into the first sketch.",
      note:"Page 153 · The final intake. Along the straight run, every link sits at the same angle. At the top, each one turns a little around its pin. Drawing that curve one link at a time helped me see how a chain made of rigid pieces can bend."
    },
    {
      photo:"vex-196.webp", title:"Off the ground",
      alt:"The first hanging mechanism sketched against the ladder, with its rails marked in red.",
      summary:"The ladder stays still. Which parts of the robot can pivot?",
      note:"Page 196 · Our first design for hanging from the ladder. I used color to separate the long rails from the smaller parts around them. Find the little circles at the ends of the bars. Those pivot points are where I start when I try to picture the drawing in motion."
    }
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
  feedbackDetails: [
    { label:"The window", photo:"light.webp", alt:"Pink light shines through the small window behind branches.", note:"The pink window is small enough to cover with a thumb. Cover it, and the iron house looks almost sealed. Let the light back in, and the chains are still there. I wanted both to fit in one glance. Remembering the tenderness in a home can make it harder to speak about a hurt that happened there. Both memories deserve to be believed." },
    { label:"The stones", photo:"stones.webp", alt:"Colored stones spill over the edge of the doorway.", note:"The stones spill across the threshold in both directions, depending on where your eye begins. Follow them out and the house gets smaller. Follow them back and you approach the same door with the pool still fresh in your mind. That second journey is one way to read the title, Feedback. A child who has begun to understand their own feelings may have something to say that changes how a parent sees the house, too." },
    { label:"The horse", photo:"pool.webp", alt:"A tiny rocking horse stands beneath two street lamps in the blue pool.", note:"A rocking horse can move for a long time and still be in exactly the same place. Beneath the two street lamps, that ordinary fact about a toy takes on a different feeling. It makes me think of turning a family argument over in your head, reaching the same painful sentence each time. From beside the horse you can look up and see the lit window. The first small change available here is where you look." }
  ],
  lifeIntro: "",
  diary: []
};
