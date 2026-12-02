// Puente role model (docs/MERGE-PLAN.md "Role → Entity Mapping"). Five roles from
// the demo; real entities (our earlier role ids) sit inside each. A player picks a
// role, then one entity; unclaimed entities are played by bots. One source of truth
// for /join, the role pages, and the server seat/permission model.

export type RoleGroup = "government" | "company" | "retail_association" | "ngo" | "big_screen";
export type NgoReceiverType = "lead" | "partner" | "specialist";

export interface EntityDef {
  id: string;            // our engine role id (G1, P1, N1 …) — the seat key
  name: string;          // display name (real organization; no logo)
  group: RoleGroup;
  receiverType?: NgoReceiverType; // NGO pages differ by receiver type
  blurb: string;         // one line shown on the role card / join picker
}

export interface GroupDef {
  group: RoleGroup;
  label: string;         // the demo's role name
  entities: EntityDef[]; // first is the default pick
}

// Government folds G2 (Guerrero State Civil Protection) into G1's page per the plan.
export const ROLE_GROUPS: GroupDef[] = [
  {
    group: "government", label: "Government",
    entities: [
      { id: "G1", name: "National EOC Director (CNPC)", group: "government", blurb: "Leads and convenes; holds the signal override, priorities, and permissions." },
      { id: "G4", name: "Federal Waivers & PROFECO", group: "government", blurb: "Issues trucking waivers and crew passes; watches prices." },
      { id: "G3", name: "SEDENA Liaison", group: "government", blurb: "Roads, security, and collection centers under Plan DN-III-E." },
    ],
  },
  {
    group: "company", label: "Company",
    entities: [
      { id: "P1", name: "Home Depot Mexico", group: "company", blurb: "Pledges generators, tarps, and tools; decides what it releases and how it moves." },
      { id: "P2", name: "Walmart de México", group: "company", blurb: "Pledges water and food from its distribution centers." },
      { id: "P3", name: "Coca-Cola FEMSA", group: "company", blurb: "Pledges water and beverage logistics." },
    ],
  },
  {
    group: "retail_association", label: "Retail Association",
    entities: [
      { id: "P4", name: "CENACED", group: "retail_association", blurb: "Business convener; sees shortfalls across members and proposes reassignments." },
    ],
  },
  {
    group: "ngo", label: "NGO",
    entities: [
      { id: "N1", name: "Cruz Roja Mexicana", group: "ngo", receiverType: "lead", blurb: "Lead receiver; holds the NGO seat at the EOC; accepts or rejects deliveries." },
      { id: "N2", name: "Red BAMX", group: "ngo", receiverType: "partner", blurb: "Partner receiver for food; delivers in its assigned areas." },
      { id: "N3", name: "Cáritas Acapulco", group: "ngo", receiverType: "partner", blurb: "Partner receiver for neighborhoods; last-mile delivery." },
      { id: "N4", name: "World Central Kitchen", group: "ngo", receiverType: "specialist", blurb: "Specialist; deploys on an EOC request and serves meals once running." },
    ],
  },
  {
    group: "big_screen", label: "Big Screen",
    entities: [], // the projector + the Map; the presenter drives it from Control
  },
];

// Every entity a person can take a seat as (excludes Big Screen and bots-only L1/L2).
export const JOINABLE_ENTITIES: EntityDef[] = ROLE_GROUPS.flatMap((g) => g.entities);
export const JOINABLE_IDS: string[] = JOINABLE_ENTITIES.map((e) => e.id);
export const entityById = (id: string): EntityDef | undefined => JOINABLE_ENTITIES.find((e) => e.id === id);
export const groupOf = (id: string): RoleGroup | undefined => entityById(id)?.group;

// Server-side permission (MERGE-PLAN "Joining" 2): a browser tied to one entity may
// only submit actions whose actor IS that entity. The server enforces this, not the
// UI. Control's PIN-gated "act as role" bypasses it (the presenter fallback).
export function canActAs(seatEntity: string | null, actorInAction: string): boolean {
  return seatEntity != null && actorInAction === seatEntity;
}
