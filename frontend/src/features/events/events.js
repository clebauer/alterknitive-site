import { links } from '../site/links'

// onLanding + short: shown on the temporary one-page site (LandingPage.jsx)
// virtual events use `whereOnline` while discord is hidden (see discord.show in links.js)
export const events = [
  {
    color: 'mint',
    title: 'virtual knit night',
    when: '2nd & 4th Monday · 6:30 – 8:00pm',
    where: 'Discord · link shared on sign-up',
    whereOnline: 'online · link shared on sign-up',
    virtual: true,
    urls: [
      { label: '2nd monday event link', url: 'https://www.meetup.com/alterknitive-fiber-arts-community/events/317406848/' },
      { label: '4th monday event link', url: 'https://www.meetup.com/alterknitive-fiber-arts-community/events/317406847/' },
    ],
    onLanding: true,
    tag: 'online',
    short: 'bring whatever you\'re working on. all skill levels, all crafts!',
    desc: 'grab your current project and hop on with us. all skill levels, all fibers; knitting, crochet, cross-stitch, you name it.',
  },
  {
    color: 'yellow',
    title: 'sip & stitch',
    when: '2nd Saturday · 12:00 – 4:00pm',
    where: 'Sierra Coffee Group · Lyndhurst, NJ',
    onLanding: true,
    urls: [{ label: 'sip & stitch event link', url: 'https://www.meetup.com/alterknitive-fiber-arts-community/events/317898905/' }],
    tag: 'in person',
    short: 'our monthly in-person meetup. drop in for an hour or stay all afternoon.',
    desc: 'our monthly in-person meetup. come for an afternoon, or drop by for an hour; all skill levels welcome, we will teach.',
  },
  {
    color: 'lavender',
    title: 'virtual admin hour',
    when: '1st & 3rd Monday · 6:30 – 8:00pm',
    where: 'Discord',
    whereOnline: 'online',
    virtual: true,
    desc: 'open planning time for anyone who wants to help shape what AlterKNITive does next.',
  },
]

export const eventWhere = (e) => (e.virtual && !links.discord.show ? e.whereOnline : e.where)