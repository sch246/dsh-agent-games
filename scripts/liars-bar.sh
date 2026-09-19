#!/usr/bin/env bash
# liars-bar.sh — 骗子酒馆（左轮暗牌）庄家助手
# 洗牌发牌、目标牌、左轮落位、验牌、开枪结算。全部用 shuf 真随机。
#
# 用法：
#   liars-bar.sh deck [人数=4]          洗牌并按座位发 5 张，输出各手牌与剩余
#   liars-bar.sh target                 随机目标牌 Q / K / A
#   liars-bar.sh bullet                 随机一把左轮实弹落位 0–5
#   liars-bar.sh verify <目标牌> <出牌...>  全为目标牌或王→真(exit 0)；否则假(exit 1)
#   liars-bar.sh shoot <实弹仓> <当前仓>     开枪：命中/未命中 + 下一仓
set -euo pipefail

cmd="${1:-}"; shift || true

case "$cmd" in
  deck)
    n="${1:-4}"
    if [ "$n" -lt 2 ] || [ "$n" -gt 4 ]; then
      echo "人数须为 2–4" >&2
      exit 1
    fi
    # 20 张：Q×6 K×6 A×6 Joker×2，洗牌
    deck=( $( (printf 'Q\n%.0s' {1..6}; printf 'K\n%.0s' {1..6}; printf 'A\n%.0s' {1..6}; printf 'Joker\n%.0s' {1..2}) | shuf ) )
    for seat in $(seq 1 "$n"); do
      base=$(( (seat - 1) * 5 ))
      echo "座位$seat: ${deck[$base]} ${deck[$((base+1))]} ${deck[$((base+2))]} ${deck[$((base+3))]} ${deck[$((base+4))]}"
    done
    rest_start=$(( 5 * n ))
    rest=()
    for (( j = rest_start; j < 20; j++ )); do rest+=("${deck[$j]}"); done
    if [ ${#rest[@]} -gt 0 ]; then
      echo "剩余: ${rest[*]}"
    else
      echo "剩余: （发完）"
    fi
    ;;
  target)
    shuf -e Q K A -n 1
    ;;
  bullet)
    shuf -i 0-5 -n 1
    ;;
  verify)
    target="${1:-}"; shift || true
    if [ -z "$target" ] || [ "$#" -eq 0 ]; then
      echo "用法: liars-bar.sh verify <目标牌> <出牌...>" >&2
      exit 2
    fi
    for card in "$@"; do
      if [ "$card" != "$target" ] && [ "$card" != "Joker" ]; then
        echo "假（$card 不是 $target 也不是王）"
        exit 1
      fi
    done
    echo "真（$# 张全是 $target 或王）"
    ;;
  shoot)
    bullet="${1:-}"; current="${2:-}"
    if [ -z "$bullet" ] || [ -z "$current" ]; then
      echo "用法: liars-bar.sh shoot <实弹仓0-5> <当前仓0-5>" >&2
      exit 2
    fi
    if [ "$bullet" = "$current" ]; then
      echo "中枪，出局。"
    else
      next=$(( (current + 1) % 6 ))
      echo "未中枪，下一仓 $next。"
    fi
    ;;
  *)
    echo "用法: liars-bar.sh {deck|target|bullet|verify|shoot} ..." >&2
    exit 2
    ;;
esac
