import ruleArrowFunctionReturnParens from "../rules/arrow-function-return-parens.js";

const configuration = {

    'plugins': {

        'custom': {

            'rules': {

                'arrow-function-return-parens': ruleArrowFunctionReturnParens
            }
        }
    },
    'rules': {

        'custom/arrow-function-return-parens': 'error'
    }
};

export default configuration;
