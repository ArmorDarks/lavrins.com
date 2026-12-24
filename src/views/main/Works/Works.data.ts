import catBaseWebsitePrototype from './images/CatBase-website-prototype.jpg?url'
import cFosSpeedLanding from './images/cFosSpeed-landing.jpg?url'
import fasenergoWebsiteIteration from './images/Fasenergo-website-iteration.jpg?url'
import mortalOnlineLanding from './images/Mortal-Online-landing.jpg?url'
import pwrRadarPrototype from './images/PWR-Radar-prototype.jpg?url'
import pwrRadarWebsite from './images/PWR-Radar-website.jpg?url'
import tgsWebsiteMindmap from './images/TGS-website-mindmap.jpg?url'
import zelenkaIdeation from './images/Zelenka-ideation.jpg?url'
import zelenkaNewOrder from './images/Zelenka-new-order.jpg?url'
import zelenkaOrderFlow from './images/Zelenka-order-flow.jpg?url'
import zelenkaOrderProcess from './images/Zelenka-order-process.jpg?url'
import zelenkaRawWireframes from './images/Zelenka-raw-wireframes.jpg?url'
import zelenkaWebsite from './images/Zelenka-website.jpg?url'
import zelenkaWireframes from './images/Zelenka-wireframes.jpg?url'

interface Work {
  title: string
  image: string
}

export const WORKS = [
  {
    title: 'Zelenka ideation',
    image: zelenkaIdeation,
  },
  {
    title: 'TGS website mindmap',
    image: tgsWebsiteMindmap,
  },
  {
    title: 'Zelenka order process',
    image: zelenkaOrderProcess,
  },
  {
    title: 'Zelenka order flow',
    image: zelenkaOrderFlow,
  },
  {
    title: 'Zelenka raw wireframes',
    image: zelenkaRawWireframes,
  },
  {
    title: 'CatBase website prototype',
    image: catBaseWebsitePrototype,
  },
  {
    title: 'Zelenka wireframes',
    image: zelenkaWireframes,
  },
  {
    title: 'PWR.Radar prototype',
    image: pwrRadarPrototype,
  },
  {
    title: 'PWR.Radar website',
    image: pwrRadarWebsite,
  },
  {
    title: 'Mortal Online landing',
    image: mortalOnlineLanding,
  },
  {
    title: 'cFosSpeed landing',
    image: cFosSpeedLanding,
  },
  {
    title: 'Zelenka order screen',
    image: zelenkaNewOrder,
  },
  {
    title: 'Zelenka website',
    image: zelenkaWebsite,
  },
  {
    title: 'Fasenergo website',
    image: fasenergoWebsiteIteration,
  },
] as const satisfies readonly Work[]
