UPDATE deals SET stage = 'Prospecting' WHERE stage = 'Initial Outreach';
UPDATE deals SET stage = 'Engaged' WHERE stage = 'Materials Sent';
UPDATE deals SET stage = 'Reviewing' WHERE stage = 'DD / Data Room';
UPDATE deals SET stage = 'Committed' WHERE stage = 'Soft Circle';
UPDATE deals SET stage = 'Closed/Funded' WHERE stage = 'Legal/Funding';