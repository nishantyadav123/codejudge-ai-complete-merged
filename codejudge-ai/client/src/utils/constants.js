// Mirrors SUPPORTED_LANGUAGES in server/config/constants.js — keep both in
// sync if a language is ever added or removed.
export const LANGUAGES = [
  {
    value: 'javascript',
    label: 'JavaScript',
    monacoId: 'javascript',
    extension: 'js',
  },
  {
    value: 'python',
    label: 'Python',
    monacoId: 'python',
    extension: 'py',
  },
  {
    value: 'java',
    label: 'Java',
    monacoId: 'java',
    extension: 'java',
  },
  {
    value: 'cpp',
    label: 'C++',
    monacoId: 'cpp',
    extension: 'cpp',
  },
];

export const getLanguage = (value) =>
  LANGUAGES.find((l) => l.value === value) || LANGUAGES[0];

// Small starter snippet per language so the editor never opens blank —
// gives new users something to run/analyze immediately once Phases 6/7 land.
export const STARTER_CODE = {
  javascript: `function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet("CodeJudge AI"));
`,
  python: `def greet(name):
    return f"Hello, {name}!"


print(greet("CodeJudge AI"))
`,
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println(greet("CodeJudge AI"));
    }

    static String greet(String name) {
        return "Hello, " + name + "!";
    }
}
`,
  cpp: `#include <iostream>
#include <string>
using namespace std;

string greet(string name) {
    return "Hello, " + name + "!";
}

int main() {
    cout << greet("CodeJudge AI") << endl;
    return 0;
}
`,
};
