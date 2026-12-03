#!/bin/bash
set -euo pipefail
# This is used to initialize the database users.

# Used for docker-compose (maybe also podman-compose)
SECRETS_PATH=/run/secrets

read_secret() {
    local value
    value=$(tr -d '\r\n' < "${SECRETS_PATH}/$1")

    if [[ ! "$value" =~ ^[a-fA-F0-9]{64}$ ]]; then
        echo "Invalid password format in $1" >&2
        exit 1
    fi

    printf '%s' "$value"
}

RV_SERVERAUTH_PASS=$(read_secret serverauth_pass)
RV_SERVERRECIPE_PASS=$(read_secret serverrecipe_pass)
RV_ROOT_PASS=$(read_secret root_pass)

mariadb \
    --protocol=socket \
    -u root \
    --password="${RV_ROOT_PASS}" <<EOF

-- Set up auth user
-- Note: Please fill in the password (where it says FILL_ME_PLEASE), and use it for authentication in private/do-login-dbconn.php
CREATE USER IF NOT EXISTS 'serverauth'@'%'
IDENTIFIED BY '${RV_SERVERAUTH_PASS}';
ALTER USER 'serverauth'@'%'
IDENTIFIED BY '${RV_SERVERAUTH_PASS}';

GRANT SELECT, UPDATE, INSERT, DELETE
ON RecipeVault.AuthTable TO 'serverauth'@'%';
GRANT EXECUTE ON PROCEDURE RecipeVault.add_user
TO 'serverauth'@'%';
GRANT EXECUTE ON PROCEDURE RecipeVault.check_pass
TO 'serverauth'@'%';
GRANT EXECUTE ON FUNCTION RecipeVault.lookup_user
TO 'serverauth'@'%';

-- Set up lookup user
-- Note: Please fill in the password (where it says FILL_ME_PLEASE), and use it for authentication in private/do-recipe-dbconn.php
CREATE USER IF NOT EXISTS 'serverrecipe'@'%'
IDENTIFIED BY '${RV_SERVERRECIPE_PASS}';
ALTER USER 'serverrecipe'@'%'
IDENTIFIED BY '${RV_SERVERRECIPE_PASS}';

-- Allow viewing non-sensitive data about users present
GRANT SELECT (UserId, EmailAddr)
ON RecipeVault.AuthTable TO 'serverrecipe'@'%';
-- Recipes, RecipeData, Ingredients, RecipeIngredients
GRANT SELECT, INSERT, UPDATE, DELETE
ON RecipeVault.Recipes TO 'serverrecipe'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE
ON RecipeVault.RecipeData TO 'serverrecipe'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE
ON RecipeVault.Ingredients TO 'serverrecipe'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE
ON RecipeVault.RecipeIngredients TO 'serverrecipe'@'%';
-- Allows using the functions and procedures
GRANT EXECUTE ON FUNCTION RecipeVault.recipe_new_revision
TO 'serverrecipe'@'%';
GRANT EXECUTE ON FUNCTION RecipeVault.recipe_latest_revision
TO 'serverrecipe'@'%';
GRANT EXECUTE ON FUNCTION RecipeVault.ingredient_id
TO 'serverrecipe'@'%';
GRANT EXECUTE ON FUNCTION RecipeVault.lookup_user
TO 'serverrecipe'@'%';
GRANT EXECUTE ON PROCEDURE RecipeVault.build_recipe_json
TO 'serverrecipe'@'%';

EOF

echo "Database application users initialized successfully."