from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from models import db, Restaurant, MenuItem, Order, OrderItem

# --- App Setup ---
app = Flask(__name__, static_folder='static', static_url_path='')
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://taste_route_user:abc123@localhost/taste_route'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db.init_app(app)
CORS(app) # Enable Cross-Origin Resource Sharing

# --- API Routes ---

@app.route('/api/restaurants', methods=['GET'])
def get_restaurants():
    """Returns a list of all restaurants."""
    restaurants = Restaurant.query.all()
    return jsonify([restaurant.to_dict() for restaurant in restaurants])

@app.route('/api/restaurants/<int:restaurant_id>', methods=['GET'])
def get_restaurant_menu(restaurant_id):
    """Returns details and menu for a specific restaurant."""
    restaurant = Restaurant.query.get_or_404(restaurant_id)
    menu_items = MenuItem.query.filter_by(restaurant_id=restaurant_id).all()
    
    response = {
        'restaurant': restaurant.to_dict(),
        'menu': [item.to_dict() for item in menu_items]
    }
    return jsonify(response)

@app.route('/api/order', methods=['POST'])
def place_order():
    """Handles order placement."""
    data = request.get_json()

    if not data or 'customerName' not in data or 'cart' not in data:
        return jsonify({'success': False, 'message': 'Invalid order data.'}), 400

    try:
        # Calculate total amount on the server-side to ensure price integrity
        total_amount = 0
        cart_items = data['cart']
        
        for item in cart_items:
            menu_item = MenuItem.query.get(item['id'])
            if menu_item:
                total_amount += menu_item.price * item['quantity']
            else:
                return jsonify({'success': False, 'message': f"Item with id {item['id']} not found."}), 404

        # Create a new order
        new_order = Order(
            customer_name=data['customerName'],
            total_amount=total_amount
        )
        db.session.add(new_order)
        db.session.commit() # Commit to get the order ID

        # Add items to the order
        for item in cart_items:
            menu_item = MenuItem.query.get(item['id'])
            order_item = OrderItem(
                order_id=new_order.id,
                item_name=menu_item.name,
                quantity=item['quantity'],
                price=menu_item.price
            )
            db.session.add(order_item)
        
        db.session.commit()

        return jsonify({'success': True, 'order_id': new_order.id})

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500

# --- Frontend Serving ---
# These routes serve your HTML files.

@app.route('/')
def serve_index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/restaurant.html')
def serve_restaurant():
    return send_from_directory(app.static_folder, 'restaurant.html')

@app.route('/checkout.html')
def serve_checkout():
    return send_from_directory(app.static_folder, 'checkout.html')


if __name__ == '__main__':
    app.run(debug=True)