/**
 * @type {import('eslint').Rule.RuleModule}
 */
const configuration = {

    'create': ($context) => ({

        'ArrowFunctionExpression': ($node) => {

            if ($node.body.type === 'BlockStatement') {

                return;
            }

            const source = $context.sourceCode;
            const body = $node.body;

            const before = source.getTokenBefore(body);
            const after = source.getTokenAfter(body);

            if (before !== null
            && before.value === '('
            && after !== null
            && after.value === ')') {

                return;
            }

            $context.report({

                'fix': ($fixer) => ($fixer.replaceText(body, '(' + source.getText(body) + ')')),
                'messageId': 'arrowFunctionReturnParens',
                'node': body
            });
        }
    }),
    'meta': {

        'fixable': 'code',
        'messages': {

            'arrowFunctionReturnParens': 'Expected parentheses around arrow function return expression.'
        },
        'type': 'layout'
    }
};

export default configuration;
