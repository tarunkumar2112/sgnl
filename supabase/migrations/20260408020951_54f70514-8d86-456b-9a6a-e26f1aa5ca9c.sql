
DELETE FROM investor_allocations
WHERE id NOT IN (
  SELECT DISTINCT ON (statement_id, fund_portfolio) id
  FROM investor_allocations
  ORDER BY statement_id, fund_portfolio, display_order ASC
);

ALTER TABLE investor_allocations
ADD CONSTRAINT unique_statement_fund UNIQUE (statement_id, fund_portfolio);
