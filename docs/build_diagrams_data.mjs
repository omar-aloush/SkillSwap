// Entities and relationships of the ER diagram, shared by build_diagrams.mjs and build_report.mjs
// [id, label, parent, parentCard, child, childCard, childTotal]  (child total participation = double line)
export const ENT = {
  User: 'USER', Skill_Category: 'SKILL_CATEGORY', Skill: 'SKILL', User_Skill: 'USER_SKILL', Wanted_Skill: 'WANTED_SKILL', Availability: 'AVAILABILITY',
  Exchange_Request: 'EXCHANGE_REQUEST', Exchange_Session: 'EXCHANGE_SESSION', Review: 'REVIEW', Notification: 'NOTIFICATION', Credit_Transaction: 'CREDIT_TRANSACTION',
}
export const REL = [
  ['contains', 'contains', 'Skill_Category', '1', 'Skill', 'M', true],
  ['offers', 'offers', 'User', '1', 'User_Skill', 'M', true],
  ['offered', 'is offered as', 'Skill', '1', 'User_Skill', 'M', true],
  ['wants', 'wants', 'User', '1', 'Wanted_Skill', 'M', true],
  ['wanted', 'is wanted as', 'Skill', '1', 'Wanted_Skill', 'M', true],
  ['has', 'has', 'User', '1', 'Availability', 'M', true],
  ['sends', 'sends', 'User', '1', 'Exchange_Request', 'M', true],
  ['receives', 'receives', 'User', '1', 'Exchange_Request', 'M', true],
  ['requested', 'is requested in', 'User_Skill', '1', 'Exchange_Request', 'M', true],
  ['selected', 'is selected in', 'Availability', '1', 'Exchange_Request', 'M', true],
  ['creates', 'creates', 'Exchange_Request', '1', 'Exchange_Session', '0..1', true],
  ['reviewed', 'is reviewed in', 'Exchange_Session', '1', 'Review', 'M', true],
  ['writes', 'writes', 'User', '1', 'Review', 'M', true],
  ['gets', 'is reviewed by', 'User', '1', 'Review', 'M', true],
  ['notifies', 'notifies', 'User', '1', 'Notification', 'M', true],
  ['about_req', 'is about', 'Exchange_Request', '1', 'Notification', 'M', false],
  ['about_rev', 'is about', 'Review', '1', 'Notification', 'M', false],
  ['owns', 'owns', 'User', '1', 'Credit_Transaction', 'M', true],
  ['generates', 'generates', 'Exchange_Session', '1', 'Credit_Transaction', 'M', false],
]
