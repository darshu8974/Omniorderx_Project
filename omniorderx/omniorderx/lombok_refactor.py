import os
import re

MODEL_DIR = r"c:\Users\darsh\Downloads\omniorderx\src\main\java\com\example\omniorderx\model"

def process_java_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
        
    if '@Data' in content:
        return
        
    # Replace the empty constructor
    # public ClassName() {} 
    class_name = os.path.basename(filepath).replace(".java", "")
    content = re.sub(r'public\s+' + class_name + r'\s*\(\)\s*\{\s*\}', '', content)
    
    # Remove simple getters and setters
    content = re.sub(r'^\s*public\s+[\w<>]+\s+get\w+\(\)\s*\{\s*return\s+[\w\.]+\s*;\s*\}\s*$', '', content, flags=re.MULTILINE)
    content = re.sub(r'^\s*public\s+void\s+set\w+\(.*?\)\s*\{\s*this.*?;\s*\}\s*$', '', content, flags=re.MULTILINE)
    content = re.sub(r'^\s*//\s*Getters and Setters\s*$', '', content, flags=re.MULTILINE)
    
    # Remove consecutive empty lines left behind
    content = re.sub(r'\n{3,}', '\n\n', content)
    
    # Add imports
    imports = "\nimport lombok.Data;\nimport lombok.NoArgsConstructor;\nimport lombok.AllArgsConstructor;\n"
    content = re.sub(r'^(package .*?;)', r'\1' + imports, content, flags=re.MULTILINE)
    
    # Add class annotations
    annotations = "@Data\n@NoArgsConstructor\n@AllArgsConstructor\n"
    content = re.sub(r'^(public class )', annotations + r'\1', content, flags=re.MULTILINE)
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
        
    print(f"Processed {filepath}")

for filename in os.listdir(MODEL_DIR):
    if filename.endswith(".java"):
        process_java_file(os.path.join(MODEL_DIR, filename))
