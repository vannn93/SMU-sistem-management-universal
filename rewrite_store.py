import re

with open('src/stores/useAppStore.ts', 'r') as f:
    content = f.read()

def add_try_catch(match):
    name = match.group(1)
    args = match.group(2)
    body = match.group(3)
    
    # We want to wrap the inside of the function with try/catch
    # but some have early returns, like disbursePayroll
    
    # Indent the body
    indented_body = "\n".join(["      " + line.strip() if line.strip() else "" for line in body.split("\n")])
    
    # Extract the title based on the action
    if name.startswith('add'):
        err_title = 'Gagal Menambahkan Data'
    elif name.startswith('update'):
        err_title = 'Gagal Memperbarui Data'
    elif name.startswith('delete'):
        err_title = 'Gagal Menghapus Data'
    elif name == 'disbursePayroll':
        err_title = 'Gagal Mencairkan Gaji'
    else:
        err_title = 'Operasi Gagal'

    new_body = f"""  {name}: async ({args}) => {{
    try {{
{indented_body}
    }} catch (error: any) {{
      console.error('{name} error:', error);
      useToastStore.getState().addToast({{ type: 'error', title: '{err_title}', message: error.message || 'Terjadi kesalahan' }});
    }}
  }},"""
    return new_body

# Match CRUD operations. They look like:
# addStudent: async (student) => {
#    ...
# },
pattern = re.compile(r'  ([a-zA-Z]+):\s*async\s*\((.*?)\)\s*=>\s*\{([\s\S]*?)\n  \},')

new_content = pattern.sub(add_try_catch, content)

with open('src/stores/useAppStore.ts', 'w') as f:
    f.write(new_content)
print("Done")
