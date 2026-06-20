# Seed Step 5 SQL Editor Batches

Run these files in order in the database SQL editor after steps 1-4.
They replace `export/05_seed_data.sql` for web-console uploads because that original file uses `COPY FROM stdin`.

If a batch errors, stop, copy the exact error, and rerun only after fixing it. Completed batches are retry-safe because they use `ON CONFLICT DO NOTHING`.

## Order
1. `01_firms_part_01.sql` — 75 rows
2. `01_firms_part_02.sql` — 75 rows
3. `01_firms_part_03.sql` — 75 rows
4. `01_firms_part_04.sql` — 75 rows
5. `01_firms_part_05.sql` — 75 rows
6. `01_firms_part_06.sql` — 75 rows
7. `01_firms_part_07.sql` — 75 rows
8. `01_firms_part_08.sql` — 75 rows
9. `01_firms_part_09.sql` — 75 rows
10. `01_firms_part_10.sql` — 75 rows
11. `01_firms_part_11.sql` — 39 rows
12. `02_api_logs_part_01.sql` — 75 rows
13. `02_api_logs_part_02.sql` — 75 rows
14. `02_api_logs_part_03.sql` — 75 rows
15. `02_api_logs_part_04.sql` — 75 rows
16. `02_api_logs_part_05.sql` — 75 rows
17. `02_api_logs_part_06.sql` — 75 rows
18. `02_api_logs_part_07.sql` — 75 rows
19. `02_api_logs_part_08.sql` — 75 rows
20. `02_api_logs_part_09.sql` — 19 rows
21. `04_app_settings.sql` — 2 rows
22. `05_profiles_part_01.sql` — 75 rows
23. `05_profiles_part_02.sql` — 75 rows
24. `05_profiles_part_03.sql` — 75 rows
25. `05_profiles_part_04.sql` — 75 rows
26. `05_profiles_part_05.sql` — 75 rows
27. `05_profiles_part_06.sql` — 75 rows
28. `05_profiles_part_07.sql` — 75 rows
29. `05_profiles_part_08.sql` — 75 rows
30. `05_profiles_part_09.sql` — 75 rows
31. `05_profiles_part_10.sql` — 75 rows
32. `05_profiles_part_11.sql` — 75 rows
33. `05_profiles_part_12.sql` — 75 rows
34. `05_profiles_part_13.sql` — 75 rows
35. `05_profiles_part_14.sql` — 18 rows
36. `06_audit_log.sql` — 42 rows
37. `07_investors.sql` — 21 rows
38. `13_deals.sql` — 18 rows
39. `14_distributions.sql` — 1 rows
40. `23_firm_intel_part_01.sql` — 75 rows
41. `23_firm_intel_part_02.sql` — 75 rows
42. `23_firm_intel_part_03.sql` — 75 rows
43. `23_firm_intel_part_04.sql` — 75 rows
44. `23_firm_intel_part_05.sql` — 75 rows
45. `23_firm_intel_part_06.sql` — 75 rows
46. `23_firm_intel_part_07.sql` — 75 rows
47. `23_firm_intel_part_08.sql` — 75 rows
48. `23_firm_intel_part_09.sql` — 17 rows
49. `25_fund_update_deliveries.sql` — 9 rows
50. `26_follow_up_tasks.sql` — 8 rows
51. `30_kpc_news.sql` — 3 rows
52. `31_leads.sql` — 11 rows
