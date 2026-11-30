#!/usr/bin/env bash

set -euo pipefail

app_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
legacy_file="$app_dir/tos_货主端首页_v1.0.html"
home_file="$app_dir/首页/index.html"

pages=(
    "首页|home"
    "预约入库|appointment-in"
    "预约出库|appointment-out"
    "预约退货(回仓)|return-in"
    "预约退货(出仓)|return-out"
    "入库查询|inbound-query"
    "出库查询|outbound-query"
    "库存记录|inventory-records"
    "盘点盈亏单|stock-check"
    "账单查询|bill-query"
    "对账单查询|reconciliation"
    "进销存报表|inventory-report"
    "商品库存周转率|product-turnover"
    "品类库存周转率|category-turnover"
    "商品出库排名|outbound-rank"
    "商品出库同比|outbound-yoy"
    "商品出库环比|outbound-mom"
    "商品信息|product-info"
    "收货客户信息|customer-info"
    "货主合同|owner-contract"
    "API申请列表|api-applications"
    "我的密钥|api-keys"
)

mkdir -p "$app_dir/首页"

if [[ -f "$legacy_file" ]]; then
    mv "$legacy_file" "$home_file"
fi

if [[ ! -f "$home_file" ]]; then
    echo "Missing source page: $home_file" >&2
    exit 1
fi

# Pages live one directory below the app root, so local dependencies move up one level.
sed -i -E 's#\.+/assets/#../assets/#g' "$home_file"

# Remember the page represented by each folder when it is opened without a hash.
if ! rg -q '__WMS_PAGE_ID__' "$home_file"; then
    perl -0pi -e 's#<script>\s*\n\s*const \{ createApp#<script>\n            window.__WMS_PAGE_ID__ = "home";\n\n            const { createApp#' "$home_file"
fi

if ! rg -q 'isKnownPage\(window\.__WMS_PAGE_ID__\)' "$home_file"; then
    perl -0pi -e 's{const pageFromHash = \(\) => \{\n\s*const page = window\.location\.hash\.replace\(/\^#/, ""\);\n\s*return isKnownPage\(page\) \? page : "home";\n\s*\};}{const pageFromHash = () => {\n                        const page = window.location.hash.replace(/^#/, "");\n                        const folderPage = isKnownPage(window.__WMS_PAGE_ID__)\n                            ? window.__WMS_PAGE_ID__\n                            : "home";\n                        return isKnownPage(page) ? page : folderPage;\n                    };}s' "$home_file"
fi

# Navigation crosses page folders while retaining the SPA as the shared page renderer.
if ! rg -q 'pageFolderMap' "$home_file"; then
    echo "Page template is missing folder navigation. Update 首页/index.html before regenerating." >&2
    exit 1
fi

for entry in "${pages[@]}"; do
    folder="${entry%%|*}"
    page_id="${entry##*|}"
    mkdir -p "$app_dir/$folder"

    if [[ "$folder" != "首页" ]]; then
        cp "$home_file" "$app_dir/$folder/index.html"
    fi

    sed -i "s#window.__WMS_PAGE_ID__ = \"[^\"]*\";#window.__WMS_PAGE_ID__ = \"$page_id\";#" "$app_dir/$folder/index.html"
done

echo "Organized ${#pages[@]} pages into page folders under $app_dir"
