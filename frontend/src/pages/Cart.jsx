
import { ShoppingBag, Trash2, Plus, Minus } from "lucide-react";

function Cart({ cart, setCart }) {

  const updateQuantity = (productId, change) => {
    setCart((previous) =>
      previous
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (productId) => {
    setCart((previous) =>
      previous.filter((item) => item.id !== productId)
    );
  };

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="cart-page">

      <h1>Your Shopping Cart</h1>
      <p>Review your delicious selections.</p>

      {cart.length === 0 ? (

        <div className="empty-cart">
          <ShoppingBag size={55} />
          <h2>Your cart is empty</h2>
          <p>Add your favourite cakes to get started!</p>
          <a href="/#products">Continue Shopping</a>
        </div>

      ) : (

        <>

          {cart.map((item) => (

            <div className="cart-item" key={item.id}>

              <div>
                <h3>{item.name}</h3>
                <p>₹{item.price}</p>
              </div>

              <div className="quantity-controls">

                <button
                  onClick={() => updateQuantity(item.id, -1)}
                  disabled={item.quantity <= 1}
                >
                  <Minus size={15} />
                </button>

                <span>{item.quantity}</span>

                <button
                  onClick={() => updateQuantity(item.id, 1)}
                >
                  <Plus size={15} />
                </button>

              </div>

              <strong>
                ₹{item.price * item.quantity}
              </strong>

              <button
                className="remove-button"
                onClick={() => removeItem(item.id)}
              >
                <Trash2 size={18} />
              </button>

            </div>

          ))}

          <div className="cart-total">

            <h2>Total: ₹{total}</h2>

            <button
              className="checkout-button"
              onClick={() => window.location.href = "/checkout"}
            >
              Proceed to Checkout
            </button>

          </div>

        </>

      )}

    </div>
  );
}

export default Cart;
