# bash all.sh <room folder> <work folder> : every change between hand poses (both ways), to and from every grip and weapon, and taps before the last change has finished. About a minute.
T=$(cd "$(dirname "$0")"; pwd); export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1; mkdir -p "$2"; [ -f "$2/geo.json" ] || node "$T/dump.js" "$1" "$2" geo
node "$T/dump.js" "$1" "$2" pairs 0/2 & node "$T/dump.js" "$1" "$2" pairs 1/2 & node "$T/dump.js" "$1" "$2" grips & wait
python3 "$T/measure.py" "$2" "$2/pairs_[0-9].json" "$2/m_pairs.json" ${3:-2}; python3 "$T/measure.py" "$2" "$2/grips_[0-9].json" "$2/m_grips.json" ${3:-2}
