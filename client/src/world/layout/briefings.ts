import type {Place} from './grounds';

// Fictional, opt-in university exercises. No personal records or automated reports.
const briefs={
  prison:['Custody officer','A guard trades access to showers for sex. A prisoner who complained has been moved into isolation.','The incident book has no entry for the transfer.','custody'],
  police:['Intake officer','An officer shares a domestic abuse survivor’s new address with her former partner.','An access log shows a lookup outside the assigned case.','custody'],
  hall:['Public clerk','A housing official demands sexual favors before approving emergency housing.','Applications stall after private appointments.','custody'],
  hospital:['Patient advocate','A clinician performs intimate examinations after patients withdraw consent.','Three patients asked for a witness and were refused.','custody'],
  school:['Student adviser','A professor threatens to fail adult students who refuse sexual contact.','The grading history changes after private meetings.','custody'],
  base:['Duty officer','A recruit reports a sexual assault by a superior who controls leave and housing.','Duty assignments changed after the report.','custody'],
  island:['Estate steward','A recruiter confiscates domestic workers’ passports and says their debt can never be repaid.','The ferry manifest shows no staff departures in months.','labor'],
  hotel:['Night manager','A guest controls several adults’ documents and forces them to see paying clients.','One adult privately asks for a phone and a way out.','labor'],
  redstreet:['Outreach worker','A pimp threatens to publish intimate images unless a worker accepts clients against her will.','She says the person waiting outside takes all her earnings.','labor'],
  cabaret:['Stage manager','A manager locks performers in a dressing room until they agree to sexual acts.','The emergency exit is chained during performances.','labor'],
  port:['Cargo inspector','A crew is trapped aboard a vessel without wages or documents.','A contractor signs all the workers’ pay slips.','labor'],
  airport:['Gate attendant','A recruiter threatens passengers’ families if they speak independently.','One traveler holds everyone’s documents and money.','labor'],
  station:['Conductor','An adult says a recruiter has threatened violence if they leave the group.','The recruiter controls every ticket and phone.','labor'],
  farm:['Field supervisor','Seasonal workers are beaten for missing quotas and charged for their own transport.','The wage ledger turns every shift into more debt.','labor'],
  market:['Vendor liaison','A supplier uses threats and unpaid labor to keep prices low.','Workers are escorted to and from locked accommodation.','labor'],
  restaurant:['Kitchen lead','A chef sexually assaults staff and threatens migrant workers with deportation.','The same manager handles all complaints.','labor'],
  cafe:['Shift lead','A supervisor demands sex in return for keeping weekend shifts.','The rota changes immediately after refusals.','labor'],
  depot:['Dispatch lead','A foreman locks exhausted drivers inside staff quarters between shifts.','Drivers cannot access the exit without a supervisor.','labor'],
  bank:['Fraud analyst','A partner forces an adult to take out loans under threats of violence.','The partner answers every question and holds the phone.','fraud'],
  exchange:['Market analyst','A promoter pays insiders to manufacture a price spike before dumping their holdings.','Promotional posts and insider sales share a timestamp.','fraud'],
  brokerage:['Account reviewer','An adviser drains retirement accounts through unauthorized trades.','Several signatures were recorded after the orders.','fraud'],
  arcade:['Floor attendant','A player is being blackmailed into buying gift cards after sending intimate photos.','The demands keep increasing after every payment.','fraud'],
  vice:['Support worker','A lender threatens violence and coerces sex to collect gambling debts.','The alleged balance rises after each payment.','fraud'],
  tech:['Security lead','An employee runs a group sharing nonconsensual intimate images of colleagues.','A colleague reports threats after asking for removal.','privacy'],
  studio:['Producer','A director coerces performers into filmed sex acts outside their agreement.','A performer says the camera kept rolling after they stopped.','privacy'],
  cinema:['Projectionist','A distributor screens secretly recorded sexual footage without permission.','The person depicted has requested removal.','privacy'],
  theatre:['Production lead','An organizer installs hidden cameras in dressing rooms.','Private footage appears in a staff group.','privacy'],
  alley:['Night steward','A group films an assault and threatens to share it unless the victim stays silent.','A witness has the uploader’s public post link.','privacy'],
  square:['Event marshal','A hate group publishes the home addresses of protesters and incites attacks.','A target reports strangers outside their door.','privacy'],
  fair:['Ride operator','An operator ignores repeated sexual harassment of riders for fear of losing ticket sales.','Independent witnesses describe the same worker.','custody'],
  football:['Coach','A coach uses violent initiation rituals and threatens to drop anyone who speaks.','A player asks to leave training without being seen.','custody'],
  court:['Referee','A team captain forces teammates to undress during violent hazing.','A player has been excluded after objecting.','custody'],
  pingpong:['Club steward','A coach demands intimate pictures in exchange for selection.','A player shows a message threatening exclusion.','privacy'],
  pool:['Lifeguard','Someone secretly films people changing and posts clips for sale.','A patron identifies a public listing.','privacy'],
  beach:['Beach patrol','A group assaults a drunk adult who cannot give consent.','A witness reports the group blocking access to help.','violence'],
  marina:['Harbor master','An assailant traps a partner on a boat and threatens to drown them.','A distress call ends abruptly.','violence'],
  homes:['Housing officer','A resident reports being strangled by a partner who controls their keys.','The resident asks that nobody call the shared phone.','violence'],
  suburb:['Community liaison','A stalker repeatedly turns up at a former partner’s home and threatens murder.','Neighbors saw the stalker waiting outside.','violence'],
  trailers:['Site steward','A landlord threatens eviction unless tenants submit to sexual contact.','A tenant requests a private way to report abuse.','custody'],
  borough:['Neighborhood liaison','A gang threatens arson to drive a minority family out of their home.','Several witnesses heard the same threat.','violence'],
  fire:['Incident commander','An abuser deliberately starts a fire while a partner is inside.','A witness reports a blocked escape route.','violence'],
  park:['Park ranger','A group beats a stranger while shouting racist threats.','Witnesses fear retaliation if named publicly.','violence'],
  forest:['Trail ranger','An adult reports being taken into the woods and sexually assaulted.','They ask for help without a public account of the attack.','violence'],
  garden:['Groundskeeper','A volunteer is assaulted after rejecting repeated sexual advances.','They ask for a different contact from the accused.','violence'],
  zoo:['Animal keeper','Staff deliberately injure animals to force performances for visitors.','The care records omit repeated injuries.','custody'],
  cemetery:['Caretaker','A hate group desecrates graves and threatens mourners.','Families report targeted messages before the attack.','violence'],
  cave:['Rescue guide','A guide abandons injured workers in an illegal mining operation.','Two crew members are missing from the exit count.','violence'],
  dungeon:['Site guard','A captive reports confinement and repeated torture by a private security group.','A witness hears calls for help behind a locked door.','violence'],
  castle:['Tour guide','A tour operator confiscates staff passports and uses physical punishment.','Workers have no independent transport home.','labor'],
} as const satisfies Record<Place,readonly [string,string,string,string]>;
export const choices={
  labor:['Alert the person controlling the workers','Arrange a private conversation with independent support','A controller may punish someone for speaking. Give the person a safe way to choose their next step.'],
  custody:['Use an independent reporting channel','Give the accused sole control of the complaint','A person who controls the complaint can intimidate witnesses or conceal records. Separate oversight from the accused.'],
  privacy:['Repost the material to gather witnesses','Restrict distribution and record the report location','Copying intimate material or addresses can repeat the harm. Use a private reporting channel.'],
  fraud:['Request a confidential independent review','Ask the suspected controller to confirm consent','A forced signature or payment does not establish free consent. Give the affected person a private way to respond.'],
  violence:['Confront the attacker alone','Seek immediate emergency assistance from safety','An unsafe intervention can expose more people to violence. Prioritize urgent help and avoid public identification.']
} as const;
export function briefing(site:string){
  if(!Object.hasOwn(briefs,site))return;
  const [lead,incident,clue,topic]=briefs[site as Place];
  return {lead,incident,clue,topic,options:choices[topic],safe:topic==='custody'||topic==='fraud'?0:1};
}
export function hostRole(site:string,slot:number){
  return [briefing(site)?.lead??'Site lead','Witness liaison','Independent reviewer'][slot];
}
