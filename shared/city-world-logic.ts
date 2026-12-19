export type CityDepartment='civic'|'finance'|'health'|'education'|'hospitality'|'creative'|'logistics'|'research'|'recreation'|'residential';
export type CityPlaceLogic={department:CityDepartment;purpose:string;inputs:string[];outputs:string[];roles:string[];interactions:string[]};

const placeSets:Record<CityDepartment,string[]>={
  civic:['prison','police','fire','hall','station','borough','cemetery'],
  finance:['bank','exchange','brokerage','market'],
  health:['hospital','pool','vice'],
  education:['school','tech'],
  hospitality:['hotel','cafe','restaurant','homes','suburb','trailers'],
  creative:['cinema','theatre','studio','alley','cabaret','arcade'],
  logistics:['port','marina','airport','depot','base'],
  research:['cave','castle','dungeon','lab'],
  recreation:['beach','fair','park','forest','garden','farm','zoo','square','pingpong','court','football'],
  residential:['island'],
};
const templates:Record<CityDepartment,Omit<CityPlaceLogic,'department'>>={
  civic:{purpose:'Protect, govern and document City life.',inputs:['reports','requests','evidence'],outputs:['decisions','case records','public services'],roles:['coordinator','reviewer','case officer'],interactions:['open case','brief council','review evidence']},
  finance:{purpose:'Analyze value, risk and exchange without live orders.',inputs:['paper data','budgets','supplier records'],outputs:['paper studies','risk notes','approved plans'],roles:['analyst','risk reviewer','controller'],interactions:['run paper study','compare scenarios','approve plan']},
  health:{purpose:'Provide care, safety and recovery planning.',inputs:['intake','symptoms','safety notes'],outputs:['care plan','risk review','referral'],roles:['triage lead','safety reviewer','care coordinator'],interactions:['start intake','review risk','prepare care plan']},
  education:{purpose:'Teach skills and verify practical improvement.',inputs:['rejected work','skill brief','learner answer'],outputs:['lesson','exercise','assessment'],roles:['instructor','curriculum designer','evaluator'],interactions:['start lesson','assign exercise','review answer']},
  hospitality:{purpose:'Coordinate people, rooms and guest services.',inputs:['reservations','requests','capacity'],outputs:['service plan','schedule','guest brief'],roles:['host','scheduler','service lead'],interactions:['book room','assign host','prepare service']},
  creative:{purpose:'Create experiences, media and public programs.',inputs:['creative brief','assets','audience notes'],outputs:['scene plan','asset brief','program'],roles:['director','designer','producer'],interactions:['draft scene','review asset','publish program']},
  logistics:{purpose:'Move people, goods and schedules safely.',inputs:['routes','inventory','arrival requests'],outputs:['route plan','dispatch','delivery record'],roles:['dispatcher','route analyst','yard lead'],interactions:['plan route','assign vehicle','confirm arrival']},
  research:{purpose:'Explore, test and preserve reliable knowledge.',inputs:['questions','sources','test data'],outputs:['research note','experiment','evidence graph'],roles:['researcher','methods reviewer','archivist'],interactions:['search memory','run test','link evidence']},
  recreation:{purpose:'Provide safe public spaces and restorative activities.',inputs:['program brief','capacity','safety checks'],outputs:['activity plan','visitor flow','event record'],roles:['program lead','guide','safety host'],interactions:['start activity','guide visitor','close event']},
  residential:{purpose:'Provide private living space and resident coordination.',inputs:['resident request','availability','support needs'],outputs:['home plan','support handoff','privacy record'],roles:['resident host','caretaker','privacy steward'],interactions:['check in','request support','handoff privately']},
};
export const cityPlaceLogic=(place:string):CityPlaceLogic=>{
  const department=(Object.entries(placeSets).find(([,places])=>places.includes(place))?.[0]??'civic') as CityDepartment;
  return {department,...templates[department]};
};
export const cityDepartments=placeSets;
export const cityUseCases={
  brainstorming:{purpose:'Generate and compare options before committing work.',roles:['facilitator','ideator','synthesizer'],outputs:['option map','decision brief']},
  'debug-lab':{purpose:'Reproduce a failure, test a fix and record the evidence.',roles:['investigator','implementer','reviewer'],outputs:['reproduction','patch evidence']},
  'incident-response':{purpose:'Coordinate an urgent response with safety and clear ownership.',roles:['incident lead','safety reviewer','communications lead'],outputs:['timeline','mitigation plan','handoff']},
  'review-room':{purpose:'Review a deliverable against acceptance criteria before release.',roles:['author','reviewer','approver'],outputs:['review record','acceptance decision']},
} as const;
