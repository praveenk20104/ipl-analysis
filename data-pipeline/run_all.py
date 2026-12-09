"""Run from the project root:  python data-pipeline/run_all.py   (needs: pip install pandas numpy)
Put the two source files in data-pipeline/raw/ as matches.csv and balls.csv"""
import runpy
for s in ['clean', 'stats', 'verify', 'export_json', 'export_filters']:
    print(f'--- {s}.py'); runpy.run_path(f'data-pipeline/{s}.py', run_name='__main__')
