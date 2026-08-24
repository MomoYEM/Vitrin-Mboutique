-- Vitrin — Extensions requises
-- pgcrypto fournit gen_random_uuid(), utilisé comme valeur par défaut des clés primaires.

create extension if not exists "pgcrypto";
