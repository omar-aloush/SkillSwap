#!/bin/bash
# Creates the SkillSwap database the first time the containers start.
# If the database already exists it is left alone, so your data survives restarts.
set -e
SQL="/opt/mssql-tools18/bin/sqlcmd -S db -U sa -P $MSSQL_SA_PASSWORD -C -b"
EXISTS=$($SQL -h -1 -Q "SET NOCOUNT ON; SELECT CASE WHEN DB_ID('SkillSwap') IS NULL THEN 0 ELSE 1 END" | tr -d '[:space:]')
if [ "$EXISTS" = "1" ]; then echo "SkillSwap database already exists, nothing to do."; exit 0; fi
for f in 01_schema 02_seed_data 03_queries; do
  echo "Running $f.sql ..."
  $SQL -i /scripts/$f.sql > /dev/null
done
echo "SkillSwap database created with sample data."
