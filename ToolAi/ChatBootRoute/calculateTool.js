export function get_Calculate(params) {
    const Operation = params.Operation;
    const num1 = params.num1;
    const num2 = params.num2;

    if( Operation === "sum") {
        return num1 + num2;
    }   
    else if (Operation === "difference") {
        return num1 - num2;
    }       
    else if (Operation === "product") {
        return num1 * num2;
    }       
    else if (Operation === "quotient") {
        if (num2 === 0) {
            return "Error: Division by zero is not allowed.";
        }       
        return num1 / num2;
    }
    else if (Operation === "mod") {
        if (num2 === 0) {
            return "Error: Division by zero is not allowed.";
        }       
        return num1 % num2;
    }       
    else {
        return "Error: Invalid operation. Please choose from sum, difference, product, quotient, or mod.";
    }
}
