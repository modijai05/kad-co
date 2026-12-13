/* KAD & Co. work. Used by the home page (featured only) and the gallery page (all).
   video: a file in videos/.  drive: a Google Drive file id (shared as "Anyone with the link").
   r = width / height of the real video (9:16 = 9/16, 16:9 = 16/9).
   poster: an image to show on the card instead of Drive's automatic thumbnail (e.g. "posters/lalit.jpg").
   thumb: false skips Drive's thumbnail (use when it is a black first frame); the card then shows
   a branded title card, with its logo if given. */
window.KAD_PROJECTS = [
    { featured: true, title: "Ather Energy", type: "Video editing \u00b7 Instagram ad", year: "2026", ratio: "9:16", r: 9 / 16, video: "videos/ather-energy.mp4",
      desc: "An Instagram ad for the electric scooter maker. I built the structure and pacing: where the hook lands, how long each shot holds, and where the cut falls on the beat." },
    { featured: true, title: "UPCX", type: "Production \u00b7 Shoot and edit \u00b7 Dubai", ratio: "16:9", r: 16 / 9, video: "videos/upcx.mp4", poster: "posters/upcx.jpg", desc: "We travelled to Dubai to shoot UPCX's event, produced it on the ground and edited the final film." },
    { title: "Integra", type: "Video editing \u00b7 Event film", ratio: "16:9", r: 16 / 9, video: "videos/integra.mp4", poster: "posters/integra.jpg" },
    { title: "XDC Network", type: "Video editing \u00b7 Web3 panel event film", ratio: "16:9", r: 16 / 9, video: "videos/xdc.mp4", poster: "posters/xdc.jpg" },
    { title: "SaaS product video", type: "Motion graphics \u00b7 SaaS explainer", ratio: "16:9", r: 16 / 9, video: "videos/saas-motion.mp4", poster: "posters/saas-motion.jpg", desc: "A fast, punchy motion graphics piece for a SaaS product: kinetic type, animated UI and bold colour to explain the product in 30 seconds." },
    { title: "ChatGPT concept", type: "Motion graphics \u00b7 Personal project", ratio: "16:9", r: 16 / 9, video: "videos/chatgpt-concept.mp4", poster: "posters/chatgpt-concept.jpg", desc: "A self-initiated motion graphics study, made as practice. Not client work and not affiliated with OpenAI." },
    { featured: true, title: "RAMA Rajasthan", type: "VFX \u00b7 Multimedia launch film", ratio: "16:9", r: 16 / 9, drive: "1oNGDCuYVXXFbMTFCj_fnGpKMOjPFfXQW", desc: "A VFX-led multimedia film for the launch of RAMA, the Rajasthan Animation and Multimedia Association, a Government of Rajasthan initiative." },
    { title: "The LaLiT", type: "Video editing \u00b7 Founder's Day film", ratio: "16:9", r: 16 / 9, drive: "1-8lFlbzuVPem1PqGKCSL9HjaeYGNTfJi", poster: "posters/lalit.jpg" },
    { title: "Spice Court", type: "Social media management \u00b7 Drinks reel", ratio: "9:16", r: 9 / 16, drive: "13t1dj6wBklDhLQk8Xdg6h2I0pQiwk3BA", poster: "posters/spice-court-drink.jpg", desc: "We run Spice Court's social media. This reel is one of the posts we made for their feed." },
    { title: "Spice Court", type: "Social media management \u00b7 Restaurant reel", ratio: "9:16", r: 9 / 16, drive: "1TKTkRYbjBfsEdDyY7UpgJc2NRR6O2xbl", poster: "posters/spice-court-outdoor.jpg", desc: "Part of our ongoing social media work for Spice Court, a multicuisine restaurant." },
    { featured: true, title: "Chaisa", type: "Production \u00b7 Shoot and edit \u00b7 Brand film", ratio: "16:9", r: 16 / 9, drive: "1SBKH5Yk1opbGBVutzHl-xq4asEC3Tnkc", desc: "Produced and edited end to end, from planning the shoot to the final cut." },
    { title: "Chaisa", type: "Production \u00b7 Shoot and edit \u00b7 Brand film, part 2", ratio: "16:9", r: 16 / 9, drive: "1lfjnfQxiS7JAzWsUlxpdUEIBh7JxxMpK", desc: "The second film from the same shoot, produced and edited in house." }
  ];
