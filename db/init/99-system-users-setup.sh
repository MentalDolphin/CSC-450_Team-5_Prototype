#!/bin/bash
set -euo pipefail
# This is used to initialize the database users.

# Used for docker-compose (maybe also podman-compose)
SECRETS_PATH=/run/secrets

read_secret() {
    local value
    value=$(tr '\r\n' '\n' < "${SECRETS_PATH}/$1")

    # This verifies that it follows openssl password format.
#    if [[ ! "$value" =~ ^[a-fA-F0-9]{64}$ ]]; then
#        echo "Invalid password format in $1" >&2
#        exit 1
#    fi

    printf '%s' "$value"
}

RV_SERVERAUTH_PASS=$(read_secret serverauth_pass)
RV_SERVERRECIPE_PASS=$(read_secret serverrecipe_pass)
RV_ROOT_PASS=$(read_secret root_pass)

mariadb \
  --protocol=socket \
  -u root \
  --password="${RV_ROOT_PASS}" \
  <<EOF

-- Set up auth user
-- Note: Please fill in the password (where it says FILL_ME_PLEASE), and use it for authentication in private/do-login-dbconn.php
create user serverauth@'%' identified by '${RV_SERVERAUTH_PASS}';

grant select, update, insert, delete
    on RecipeVault.AuthTable
    to 'serverauth'@'%';
grant execute
    on procedure RecipeVault.add_user
    to 'serverauth'@'%';
grant execute
    on procedure RecipeVault.check_pass
    to 'serverauth'@'%';
grant execute
    on function RecipeVault.lookup_user
    to 'serverauth'@'%';

-- Set up lookup user
-- Note: Please fill in the password (where it says FILL_ME_PLEASE), and use it for authentication in private/do-recipe-dbconn.php
create user serverrecipe@'%' identified by '${RV_SERVERRECIPE_PASS}';

-- Allow viewing non-sensitive data about users present
grant select (UserId, EmailAddr)
    on RecipeVault.AuthTable
    to 'serverrecipe'@'%';
-- Recipes, RecipeData, Ingredients, RecipeIngredients
grant select, insert, update, delete
    on RecipeVault.Recipes
    to 'serverrecipe'@'%';
grant select, insert, update, delete
    on RecipeVault.RecipeData
    to 'serverrecipe'@'%';
grant select, insert, update, delete
    on RecipeVault.Ingredients
    to 'serverrecipe'@'%';
grant select, insert, update, delete
    on RecipeVault.RecipeIngredients
    to 'serverrecipe'@'%';
-- Allows using the functions and procedures
grant execute
    on function RecipeVault.recipe_new_revision
    to 'serverrecipe'@'%';
grant execute
    on function RecipeVault.recipe_latest_revision
    to 'serverrecipe'@'%';
grant execute
    on function RecipeVault.ingredient_id
    to 'serverrecipe'@'%';
grant execute
    on function RecipeVault.lookup_user
    to 'serverrecipe'@'%';
grant execute
    on procedure RecipeVault.build_recipe_json
    to 'serverrecipe'@'%';

EOF

# Get exit status from `mariadb`
mariadb_status=$?
if [ $mariadb_status = 0 ]; then
  echo "Database initialized successfully."
else
  echo "Database initialization failed with error code $mariadb_status"
  exit $mariadb_status
fi
