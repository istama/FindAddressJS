#
# 住所のCSVをJSONオブジェクトのjavascriptコードに変換する
# <使い方>
#   .\ConvertAddressCsvToJsonObject.ps1 > address-list.js
#
$filename = "KEN_ALL.CSV"

# CSVテキストから住所オブジェクトを作成する
function New-AddressList {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true, ValueFromPipeline = $true)]
            [string]$csv
        )
    Begin {
        $isKakkoOpened = $false
    }
    Process {
        $cols = $csv -split ','
        if ($cols.Length -lt 9) {
            continue
        }

        $entry = [PSCustomObject]@{
            zipcode = $cols[2].Trim('"')
            ken = $cols[6].Trim('"')
            city = $cols[7].Trim('"')
            town = $cols[8].Trim('"')
            kenYomi = $cols[3].Trim('"') | Convert-FullWidthKatakanaToHalfWidth
            cityYomi = $cols[4].Trim('"') | Convert-FullWidthKatakanaToHalfWidth
            townYomi = $cols[5].Trim('"') | Convert-FullWidthKatakanaToHalfWidth
        }

        if (!$isKakkoOpened) {
            # 町域にカッコがついている場合はとる
            if ($entry.town.Contains("（")) {
                # 同じ行でカッコを閉じたかどうか
                $isKakkoOpened = !$entry.town.Contains("）")
                $entry.town = ($entry.town -split '（')[0]
                $entry.townYomi = ($entry.townYomi -split '（')[0]
            }
        }
        else {
            # カッコを閉じたかどうか
            $isKakkoOpened = !$entry.town.Contains("）")
        }
        
        $entry
    }
}

# 全角カタカナを半角カタカナに変換する
function Convert-FullWidthKatakanaToHalfWidth {
    [CmdletBinding()]
    param (
        [Parameter(Mandatory=$true, ValueFromPipeline=$true)]
        [string]$text
    )

    process {
        # 全角→半角の対応表（濁音・半濁音も1セットで扱う）
        $map = @{
            "ア"="ｱ"; "イ"="ｲ"; "ウ"="ｳ"; "エ"="ｴ"; "オ"="ｵ";
            "カ"="ｶ"; "キ"="ｷ"; "ク"="ｸ"; "ケ"="ｹ"; "コ"="ｺ";
            "サ"="ｻ"; "シ"="ｼ"; "ス"="ｽ"; "セ"="ｾ"; "ソ"="ｿ";
            "タ"="ﾀ"; "チ"="ﾁ"; "ツ"="ﾂ"; "テ"="ﾃ"; "ト"="ﾄ";
            "ナ"="ﾅ"; "ニ"="ﾆ"; "ヌ"="ﾇ"; "ネ"="ﾈ"; "ノ"="ﾉ";
            "ハ"="ﾊ"; "ヒ"="ﾋ"; "フ"="ﾌ"; "ヘ"="ﾍ"; "ホ"="ﾎ";
            "マ"="ﾏ"; "ミ"="ﾐ"; "ム"="ﾑ"; "メ"="ﾒ"; "モ"="ﾓ";
            "ヤ"="ﾔ"; "ユ"="ﾕ"; "ヨ"="ﾖ";
            "ラ"="ﾗ"; "リ"="ﾘ"; "ル"="ﾙ"; "レ"="ﾚ"; "ロ"="ﾛ";
            "ワ"="ﾜ"; "ヲ"="ｦ"; "ン"="ﾝ";
            "ァ"="ｧ"; "ィ"="ｨ"; "ゥ"="ｩ"; "ェ"="ｪ"; "ォ"="ｫ";
            "ッ"="ｯ"; "ャ"="ｬ"; "ュ"="ｭ"; "ョ"="ｮ";

            # 濁音
            "ガ"="ｶﾞ"; "ギ"="ｷﾞ"; "グ"="ｸﾞ"; "ゲ"="ｹﾞ"; "ゴ"="ｺﾞ";
            "ザ"="ｻﾞ"; "ジ"="ｼﾞ"; "ズ"="ｽﾞ"; "ゼ"="ｾﾞ"; "ゾ"="ｿﾞ";
            "ダ"="ﾀﾞ"; "ヂ"="ﾁﾞ"; "ヅ"="ﾂﾞ"; "デ"="ﾃﾞ"; "ド"="ﾄﾞ";
            "バ"="ﾊﾞ"; "ビ"="ﾋﾞ"; "ブ"="ﾌﾞ"; "ベ"="ﾍﾞ"; "ボ"="ﾎﾞ";
            "ヴ"="ｳﾞ";

            # 半濁音
            "パ"="ﾊﾟ"; "ピ"="ﾋﾟ"; "プ"="ﾌﾟ"; "ペ"="ﾍﾟ"; "ポ"="ﾎﾟ";

            # 長音記号
            "ー"="ｰ";
            
            # 数値
            "１"="1"; "２"="2"; "３"="3"; "４"="4"; "５"="5";
            "６"="6"; "７"="7"; "８"="8"; "９"="9"; "０"="0";
            
            # 英字
            "Ａ"="A"; "Ｂ"="B"; "Ｃ"="C"; "Ｄ"="D"; "Ｅ"="E";
            "Ｆ"="F"; "Ｇ"="G"; "Ｈ"="H"; "Ｉ"="I"; "Ｊ"="J";
            "Ｋ"="K"; "Ｌ"="L"; "Ｍ"="M"; "Ｎ"="N"; "Ｏ"="O";
            "Ｐ"="P"; "Ｑ"="Q"; "Ｒ"="R"; "Ｓ"="S"; "Ｔ"="T";
            "Ｕ"="U"; "Ｖ"="V"; "Ｗ"="W"; "Ｘ"="X"; "Ｙ"="Y";
            "Ｚ"="Z";
        }

        foreach ($key in $map.Keys) {
            $Text = $Text -replace [regex]::Escape($key), $map[$key]
        }
        return $text
    }
}

# 住所リストをJSONオブジェクトに変換する
function ConvertTo-FullAddressJsonObject($addrs) {
    $jsonArrayText = @($addrs | ForEach-Object {
        $zipcode = """zipcode"":""$($_.zipcode)"""
        $ken = """ken"":""$($_.ken)"""
        $city = """city"":""$($_.city)"""
        $town = """town"":""$($_.town)"""
        $kenYomi = """kenYomi"":""$($_.kenYomi)"""
        $cityYomi = """cityYomi"":""$($_.cityYomi)"""
        $townYomi = """townYomi"":""$($_.townYomi)"""
        "    {$zipcode,$ken,$city,$town,$kenYomi,$cityYomi,$townYomi}"
    }) -join ",`n"

    @"
const fullAddressList =[
$jsonArrayText
];
"@
}

# 住所リストのうち１つのフィールドと郵便番号でJSONオブジェクトに変換する
function ConvertTo-OneFieldAndZipcodesJsonObject($addrs, $fieldName, $fieldLength, $zipcodeLength) {
    # 引数で指定したフィールド名でソートする
    $sortedAddrs = $addrs | Sort-Object -Property $fieldName

    $oneFieldAddrs = @()
    $data = @{}
    $sortedAddrs | ForEach-Object {
        # 住所のデータと郵便番号を引数で指定した長さに切り詰める
        $value = $($_.$fieldName)
        if ($value.Length -gt $fieldLength) {
            $value = $value.Substring(0, $fieldLength)
        }
        $zipcode = $($_.zipcode).Substring(0, $zipcodeLength)

        # 新しいデータなら配列に追加する
        if (!($data.ContainsKey("fieldValue")) -or $value -ne $data.fieldValue) {
            $data = @{
                fieldValue = $value
                zipcodes = @()
            }
            $oneFieldAddrs += $data
        }
        
        # 郵便番号リストに追加する（重複は除く）
        if (!$data.zipcodes.Contains($zipcode)) {
            $data.zipcodes += $zipcode
        }
    }

    # JSONオブジェクトに変換する
    $jsonArrayText = @($oneFieldAddrs | ForEach-Object {
        # 郵便番号を昇順にソートする
        $zips = $_.zipcodes | Sort-Object | ForEach-Object { """$($_)""" }

        $field = """$($fieldName)"":""$($_.fieldValue)"""
        $zipcodes = """zipcodes"":[$($zips -join ',')]"
        "    {$field,$zipcodes}"
    }) -join ",`n"

    @"
const $($fieldName)List =[
$jsonArrayText
];
"@
}


Write-Host "住所を読み込んでいます..."
$addressList = Get-Content -Path $filename -Encoding UTF8 | New-AddressList | Sort-Object zipcode
Write-Host "fullAddressListを出力しています..."
ConvertTo-FullAddressJsonObject -addrs $addressList
Write-Host "kenListを出力しています..."
ConvertTo-OneFieldAndZipcodesJsonObject -addrs $addressList -fieldName "ken" -fieldLength 4 -zipcodeLength 3
Write-Host "cityListを出力しています..."
ConvertTo-OneFieldAndZipcodesJsonObject -addrs $addressList -fieldName "city" -fieldLength 4 -zipcodeLength 4
Write-Host "townListを出力しています..."
ConvertTo-OneFieldAndZipcodesJsonObject -addrs $addressList -fieldName "town" -fieldLength 2 -zipcodeLength 7

Write-Host "kenYomiListを出力しています..."
ConvertTo-OneFieldAndZipcodesJsonObject -addrs $addressList -fieldName "kenYomi" -fieldLength 4 -zipcodeLength 3
Write-Host "cityYomiListを出力しています..."
ConvertTo-OneFieldAndZipcodesJsonObject -addrs $addressList -fieldName "cityYomi" -fieldLength 4 -zipcodeLength 3
Write-Host "townYomiListを出力しています..."
ConvertTo-OneFieldAndZipcodesJsonObject -addrs $addressList -fieldName "townYomi" -fieldLength 3 -zipcodeLength 7