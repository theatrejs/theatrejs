import {MATHEMATICS, NEURAL_NETWORK_ACTIVATION_TYPES} from '../index.js';

/**
 * The default initial bias.
 * @type {number}
 * @constant
 * @private
 */
const $BIAS = 1 / 10;

/**
 * The default initial learning rate.
 * @type {number}
 * @constant
 * @private
 */
const $LEARNING = 1 / 10;

/**
 * Creates neural networks.
 *
 * @example
 *
 * // minimal
 * const network = new NeuralNetwork({
 *
 *     $network: [2, 10, 1]
 * });
 *
 * @example
 *
 * // full
 * const network = new NeuralNetwork({
 *
 *     $activation: NEURAL_NETWORK_ACTIVATION_TYPES.SIGMOID,
 *     $biases: () => 0.1,
 *     $learning: 0.1,
 *     $network: [2, 10, 1],
 *     $weights: () => (Math.random() * 2 - 1)
 * });
 *
 * @example
 *
 * // without batching
 * for (let $iteration = 0; $iteration < 100000; $iteration += 1) {
 *
 *     network.train([[0, 0]], [[1]]);
 *     network.train([[0, 1]], [[0]]);
 *     network.train([[1, 0]], [[0]]);
 *     network.train([[1, 1]], [[1]]);
 * }
 *
 * const ones = network.predict([[0, 0], [1, 1]]);
 *
 * @example
 *
 * // with batching
 * for (let $iteration = 0; $iteration < 100000; $iteration += 1) {
 *
 *     network.train([[0, 0], [0, 1], [1, 0], [1, 1]], [[1], [0], [0], [1]]);
 * }
 *
 * const ones = network.predict([[0, 0], [1, 1]]);
 *
 * @example
 *
 * // with loss checking
 * let iterations = 0;
 *
 * while (network.loss([[0, 0], [0, 1], [1, 0], [1, 1]], [[1], [0], [0], [1]]) > 1 / 1000) {
 *
 *     network.train([[0, 0], [0, 1], [1, 0], [1, 1]], [[1], [0], [0], [1]]);
 *
 *     iterations += 1;
 *
 *     if (iterations >= 100000) {
 *
 *         break;
 *     }
 * }
 *
 * const ones = network.predict([[0, 0], [1, 1]]);
 */
class NeuralNetwork {

    /**
     * @callback TypeActivation An activation function.
     * @param {number} $x The value to transform.
     * @returns {number}
     * @public
     *
     * @memberof NeuralNetwork
     */

    /**
     * @callback TypeHandlerFill A handler to fill matrices with initial values.
     * @param {number} $index The matrix index of the current cell.
     * @param {number} $row The row index of the current cell.
     * @param {number} $column The column index of the current cell.
     * @returns {number}
     * @public
     *
     * @memberof NeuralNetwork
     */

    /**
     * @callback TypeHandlerMap A handler to map values of matrices.
     * @param {object} $parameters The given parameters.
     * @param {number} $parameters.$column The column index of the current cell.
     * @param {number} $parameters.$row The row index of the current cell.
     * @param {number} $parameters.$value The value of the current cell.
     * @returns {number}
     * @public
     *
     * @memberof NeuralNetwork
     */

    /**
     * @typedef {Array<number>} TypeLayer A layer.
     * @public
     *
     * @memberof NeuralNetwork
     */

    /**
     * @typedef {Array<TypeLayer>} TypeLayerBatch A batch of layers.
     * @public
     *
     * @memberof NeuralNetwork
     */

    /**
     * @typedef {Array<TypeLayer>} TypeMatrix A matrix.
     * @private
     */

    /**
     * @typedef {object} TypeSerialized A serialized neural network.
     * @property {TypeTypeActivation} $activation The activation type.
     * @property {Array<TypeMatrix>} $biases The biases structure.
     * @property {number} $learning The learning rate.
     * @property {Array<number>} $network The network representation (each number represents a distinct layer with its amount of neurons).
     * @property {Array<TypeMatrix>} $weights The weights structure.
     * @private
     */

    /**
     * @typedef {(NEURAL_NETWORK_ACTIVATION_TYPES.RECTIFIED_LINEAR_UNIT | NEURAL_NETWORK_ACTIVATION_TYPES.SIGMOID | NEURAL_NETWORK_ACTIVATION_TYPES.TANGENT_HYPERBOLIC)} TypeTypeActivation An activation function type.
     * @public
     *
     * @memberof NeuralNetwork
     */

    /**
     * Stores the mapping between the activation function types and their activation functions (pairs of activation and derivative functions).
     * @type {Map<TypeTypeActivation, Array<TypeActivation>>}
     * @public
     * @readonly
     * @static
     */
    static mappingActivations = new Map([

        [NEURAL_NETWORK_ACTIVATION_TYPES.RECTIFIED_LINEAR_UNIT, [MATHEMATICS.rectifiedLinearUnit, MATHEMATICS.rectifiedLinearUnitPrime]],
        [NEURAL_NETWORK_ACTIVATION_TYPES.SIGMOID, [MATHEMATICS.sigmoid, MATHEMATICS.sigmoidPrime]],
        [NEURAL_NETWORK_ACTIVATION_TYPES.TANGENT_HYPERBOLIC, [MATHEMATICS.tangentHyperbolic, MATHEMATICS.tangentHyperbolicPrime]]
    ]);

    /**
     * Stores the activation function.
     * @type {TypeActivation}
     * @private
     */
    $activate;

    /**
     * Stores the activation type.
     * @type {TypeTypeActivation}
     * @private
     */
    $activation;

    /**
     * Stores the active layers.
     * @type {Array<TypeMatrix>}
     * @private
     */
    $actives;

    /**
     * Stores the biases structure.
     * @type {Array<TypeMatrix>}
     * @private
     */
    $biases;

    /**
     * Stores the derivative function.
     * @type {TypeActivation}
     * @private
     */
    $derivate;

    /**
     * Stores the non-active layers.
     * @type {Array<TypeMatrix>}
     * @private
     */
    $layers;

    /**
     * Stores the learning rate.
     * @type {number}
     * @private
     */
    $learning;

    /**
     * Stores the network representation (each number represents a distinct layer with its amount of neurons).
     * @type {Array<number>}
     * @private
     */
    $network;

    /**
     * Stores the weights structure.
     * @type {Array<TypeMatrix>}
     * @private
     */
    $weights;

    /**
     * Gets the activation type.
     * @type {TypeTypeActivation}
     * @public
     */
    get activation() {

        return this.$activation;
    }

    /**
     * Gets the biases structure.
     * @type {Array<TypeMatrix>}
     * @public
     */
    get biases() {

        return this.$biases;
    }

    /**
     * Gets the learning rate.
     * @type {number}
     * @public
     */
    get learning() {

        return this.$learning;
    }

    /**
     * Gets the network representation (each number represents a distinct layer with its amount of neurons).
     * @type {Array<number>}
     * @public
     */
    get network() {

        return this.$network;
    }

    /**
     * Gets the weights structure.
     * @type {Array<TypeMatrix>}
     * @public
     */
    get weights() {

        return this.$weights;
    }

    /**
     * Creates a new neural network.
     * @param {object} $parameters The given parameters.
     * @param {TypeTypeActivation} [$parameters.$activation] The type of the activation functions to use.
     * @param {TypeHandlerFill} [$parameters.$biases] The fill handler of the initial biases to use.
     * @param {number} [$parameters.$learning] The learning rate to use (in ]0, 1] range).
     * @param {Array<number>} $parameters.$network The network representation (each number represents a distinct layer with its amount of neurons) (must have a minimum of three values).
     * @param {TypeHandlerFill} [$parameters.$weights] The fill handler of the initial weights to use.
     */
    constructor({$activation = NEURAL_NETWORK_ACTIVATION_TYPES.SIGMOID, $biases = () => ($BIAS), $learning = $LEARNING, $network, $weights = () => (Math.random() * 2 - 1)}) {

        this.$activation = $activation;
        this.$learning = $learning;
        this.$network = [...$network];

        const [activate, derivate] = NeuralNetwork.mappingActivations.get(this.$activation);

        this.$activate = activate;
        this.$derivate = derivate;

        const biases = [];
        const weights = [];

        for (let $iterator = 0, $length = $network.length - 1; $iterator < $length; $iterator += 1) {

            weights.push(this.$create($iterator, $network[$iterator], $network[$iterator + 1], $weights));
            biases.push(this.$create($iterator, 1, $network[$iterator + 1], $biases));
        }

        this.$actives = [];
        this.$biases = biases;
        this.$layers = [];
        this.$weights = weights;
    }

    /**
     * Deserializes the given neural network representation.
     * @param {string} $serialized The neural network representation.
     * @returns {NeuralNetwork}
     * @public
     * @static
     */
    static deserialize($serialized) {

        /**
         * @type {TypeSerialized}
         */
        const {$activation, $biases, $learning, $network, $weights} = JSON.parse($serialized);

        return new NeuralNetwork({

            $activation: $activation,
            $biases: ($index, $row, $column) => ($biases[$index][$row][$column]),
            $learning: $learning,
            $network: $network,
            $weights: ($index, $row, $column) => ($weights[$index][$row][$column])
        });
    }

    /**
     * Serializes the given neural network.
     * @param {NeuralNetwork} $neuralNetwork The given neural network.
     * @returns {string}
     * @public
     * @static
     */
    static serialize($neuralNetwork) {

        return JSON.stringify({

            $activation: $neuralNetwork.activation,
            $biases: $neuralNetwork.biases,
            $learning: $neuralNetwork.learning,
            $network: $neuralNetwork.network,
            $weights: $neuralNetwork.weights
        });
    }

    /**
     * Creates a new matrix.
     * @param {number} $index The reference matrix index.
     * @param {number} $rows The number of rows to create.
     * @param {number} $columns The number of columns to create.
     * @param {TypeHandlerFill} $filler The fill handler to use.
     * @returns {TypeMatrix}
     * @private
     */
    $create($index, $rows, $columns, $filler) {

        /**
         * @type {TypeMatrix}
         */
        const matrix = [];

        for (let $row = 0; $row < $rows; $row += 1) {

            matrix[$row] = [];

            for (let $column = 0; $column < $columns; $column += 1) {

                matrix[$row][$column] = $filler($index, $row, $column);
            }
        }

        return matrix;
    }

    /**
     * Creates a new matrix from the Hadamard product of the two given matrices.
     * @param {TypeMatrix} $a The first matrix to use.
     * @param {TypeMatrix} $b The second matrix to use.
     * @returns {TypeMatrix}
     * @private
     */
    $hadamard($a, $b) {

        return this.$map($a, ({$row, $column}) => {

            return $a[$row][$column] * $b[$row][$column];
        });
    }

    /**
     * Updates the network from the outputs of a prediction (with backpropagation by batch gradient descent).
     * @param {TypeLayerBatch} $output The batch for each output layer to use.
     * @param {TypeLayerBatch} $target The target batch for each output layer.
     * @private
     */
    $learn($output, $target) {

        const biases = [];
        const weights = [];

        const [inputs] = this.$layers;
        const entries = inputs.length;

        let error = this.$subtract($output, $target);
        let delta = this.$hadamard(error, this.$map(this.$layers[this.$weights.length], ({$value}) => (this.$derivate($value))));
        let gradient = this.$multiply(this.$transpose(this.$actives[this.$weights.length - 2]), delta);

        biases.unshift(this.$subtract(this.$biases[this.$biases.length - 1], this.$scale(this.$squash(delta), this.$learning / entries)));
        weights.unshift(this.$subtract(this.$weights[this.$weights.length - 1], this.$scale(gradient, this.$learning / entries)));

        for (let $iterator = this.$weights.length; $iterator > 2; $iterator -= 1) {

            error = this.$multiply(delta, this.$transpose(this.$weights[$iterator - 1]));
            delta = this.$hadamard(error, this.$map(this.$layers[$iterator - 1], ({$value}) => (this.$derivate($value))));
            gradient = this.$multiply(this.$transpose(this.$actives[$iterator - 3]), delta);

            biases.unshift(this.$subtract(this.$biases[$iterator - 2], this.$scale(this.$squash(delta), this.$learning / entries)));
            weights.unshift(this.$subtract(this.$weights[$iterator - 2], this.$scale(gradient, this.$learning / entries)));
        }

        error = this.$multiply(delta, this.$transpose(this.$weights[1]));
        delta = this.$hadamard(error, this.$map(this.$layers[1], ({$value}) => (this.$derivate($value))));
        gradient = this.$multiply(this.$transpose(inputs), delta);

        biases.unshift(this.$subtract(this.$biases[0], this.$scale(this.$squash(delta), this.$learning / entries)));
        weights.unshift(this.$subtract(this.$weights[0], this.$scale(gradient, this.$learning / entries)));

        this.$layers = [];
        this.$actives = [];

        this.$biases = biases;
        this.$weights = weights;
    }

    /**
     * Creates a new matrix from the mapping of the given matrix with the given handler.
     * @param {TypeMatrix} $matrix The matrix to use.
     * @param {TypeHandlerMap} $handler The map handler to use.
     * @returns {TypeMatrix}
     * @private
     */
    $map($matrix, $handler) {

        /**
         * @type {TypeMatrix}
         */
        const matrix = [];

        for (let $row = 0, $rows = $matrix.length; $row < $rows; $row += 1) {

            matrix[$row] = [];

            for (let $column = 0, $columns = $matrix[0].length; $column < $columns; $column += 1) {

                matrix[$row][$column] = $handler({

                    $column: $column,
                    $row: $row,
                    $value: $matrix[$row][$column]
                });
            }
        }

        return matrix;
    }

    /**
     * Creates a new matrix from the product of the two given matrices.
     * @param {TypeMatrix} $a The first matrix to use.
     * @param {TypeMatrix} $b The second matrix to use.
     * @returns {TypeMatrix}
     * @private
     */
    $multiply($a, $b) {

        /**
         * @type {TypeMatrix}
         */
        const matrix = [];

        for (let $row = 0, $rows = $a.length; $row < $rows; $row += 1) {

            matrix[$row] = [];

            for (let $column = 0, $columns = $b[0].length; $column < $columns; $column += 1) {

                matrix[$row][$column] = 0;

                for (let $iterator = 0, $iterators = $a[0].length; $iterator < $iterators; $iterator += 1) {

                    matrix[$row][$column] += $a[$row][$iterator] * $b[$iterator][$column];
                }
            }
        }

        return matrix;
    }

    /**
     * Creates a new matrix from the scaling of the given matrix with the given factor.
     * @param {TypeMatrix} $matrix The matrix to use.
     * @param {number} $factor The factor to use.
     * @returns {TypeMatrix}
     * @private
     */
    $scale($matrix, $factor) {

        return this.$map($matrix, ({$value}) => {

            return $value * $factor;
        });
    }

    /**
     * Creates a new matrix from the squashing of the given matrix.
     * @param {TypeMatrix} $matrix The matrix to use.
     * @returns {TypeMatrix}
     * @private
     */
    $squash($matrix) {

        /**
         * @type {TypeMatrix}
         */
        const matrix = [[]];

        for (let $column = 0, $columns = $matrix[0].length; $column < $columns; $column += 1) {

            matrix[0][$column] = 0;

            for (let $row = 0, $rows = $matrix.length; $row < $rows; $row += 1) {

                matrix[0][$column] += $matrix[$row][$column];
            }
        }

        return matrix;
    }

    /**
     * Creates a new matrix from the subtraction of the two given matrices.
     * @param {TypeMatrix} $a The first matrix to use.
     * @param {TypeMatrix} $b The second matrix to use.
     * @returns {TypeMatrix}
     * @private
     */
    $subtract($a, $b) {

        return this.$map($a, ({$row, $column}) => {

            return $a[$row][$column] - $b[$row][$column];
        });
    }

    /**
     * Creates a new matrix from the transpose of the given matrix.
     * @param {TypeMatrix} $matrix The matrix to use.
     * @returns {TypeMatrix}
     * @private
     */
    $transpose($matrix) {

        /**
         * @type {TypeMatrix}
         */
        const matrix = [];

        for (let $row = 0, $rows = $matrix[0].length; $row < $rows; $row += 1) {

            matrix[$row] = [];

            for (let $column = 0, $columns = $matrix.length; $column < $columns; $column += 1) {

                matrix[$row][$column] = $matrix[$column][$row];
            }
        }

        return matrix;
    }

    /**
     * Compresses the biases and the weights of the network to the given amount of decimals.
     * @param {number} [$decimals] The amount of decimals.
     * @returns {this}
     * @public
     */
    compress($decimals = 6) {

        /**
         * @type {TypeHandlerMap}
         */
        const compressor = ({$value}) => (parseFloat($value.toFixed($decimals)));

        this.$biases = this.$biases.map(($matrix) => (this.$map($matrix, compressor)));
        this.$weights = this.$weights.map(($matrix) => (this.$map($matrix, compressor)));

        return this;
    }

    /**
     * Gets the loss of the network from the given inputs ("Mean Squared Error").
     * @param {TypeLayerBatch} $inputs The batch for each input layer to use.
     * @param {TypeLayerBatch} $targets The target batch for each output layer.
     * @returns {number}
     * @public
     */
    loss($inputs, $targets) {

        const outputs = this.predict($inputs);
        const [first] = outputs;

        const rows = outputs.length;
        const columns = first.length;

        let total = 0;

        for (let $row = 0; $row < rows; $row += 1) {

            for (let $column = 0; $column < columns; $column += 1) {

                const error = outputs[$row][$column] - $targets[$row][$column];

                total += error ** 2;
            }
        }

        return total / (rows * columns);
    }

    /**
     * Mutates the weights of the network.
     * @param {TypeHandlerMap} $handler The mutation handler to use.
     * @returns {this}
     * @public
     */
    mutate($handler) {

        this.$weights = this.$weights.map(($matrix) => (this.$map($matrix, $handler)));

        return this;
    }

    /**
     * Predicts the result of a forward pass from the given inputs.
     * @param {TypeLayerBatch} $inputs The batch for each input layer to use.
     * @returns {TypeLayerBatch}
     * @public
     */
    predict($inputs) {

        this.$layers = [$inputs];
        this.$actives = [];

        let values = $inputs;

        for (let $iterator = 0, $length = this.$network.length - 1; $iterator < $length; $iterator += 1) {

            const weighted = this.$multiply(values, this.$weights[$iterator]);
            const biased = this.$map(weighted, ({$column, $value}) => ($value + this.$biases[$iterator][0][$column]));

            values = this.$map(biased, ({$value}) => (this.$activate($value)));

            this.$layers.push(biased);
            this.$actives.push(values);
        }

        return values;
    }

    /**
     * Trains the network (with a forward pass then a backpropagation by batch gradient descent).
     * @param {TypeLayerBatch} $inputs The batch for each input layer to use.
     * @param {TypeLayerBatch} $target The target batch for each output layer.
     * @returns {this}
     * @public
     */
    train($inputs, $target) {

        const output = this.predict($inputs);

        this.$learn(output, $target);

        return this;
    }
}

export {

    NeuralNetwork
};

export default NeuralNetwork;
