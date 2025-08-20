# seed.py
from app import app, db
from models import Restaurant, MenuItem

def seed_data():
    with app.app_context():
        db.drop_all()
        db.create_all()

        # --- 6 RESTAURANTS with correct local image paths ---
        resto1 = Restaurant(name='The Golden Olive', cuisine='Italian', rating=4.5, image_url='/images/resto_italian.jpeg')
        resto2 = Restaurant(name='Salsa Fiesta', cuisine='Mexican', rating=4.2, image_url='/images/resto_mexican.jpeg')
        resto3 = Restaurant(name='Tokyo Bites', cuisine='Japanese', rating=4.8, image_url='/images/resto_japanese.jpeg')
        resto4 = Restaurant(name='Curry Kingdom', cuisine='Indian', rating=4.6, image_url='/images/resto_indian.jpeg')
        resto5 = Restaurant(name='Burger Barn', cuisine='American', rating=4.1, image_url='/images/resto_american.jpeg')
        resto6 = Restaurant(name='Green Leaf Cafe', cuisine='Healthy', rating=4.9, image_url='/images/resto_healthy.jpeg')
        
        db.session.add_all([resto1, resto2, resto3, resto4, resto5, resto6])
        db.session.commit()

        # --- MENU ITEMS (3 for each, with correct local image paths) ---

        db.session.add_all([
            # Golden Olive
            MenuItem(restaurant_id=resto1.id, name='Margherita Pizza', description='Tomato, mozzarella, basil.', price=14.99, image_url='/images/menu_pizza.jpeg', is_vegetarian=True),
            MenuItem(restaurant_id=resto1.id, name='Spaghetti Carbonara', description='Pasta, eggs, cheese, pancetta.', price=17.50, image_url='/images/menu_carbonara.jpeg'),
            MenuItem(restaurant_id=resto1.id, name='Tiramisu', description='Coffee, mascarpone, cocoa.', price=8.00, image_url='/images/menu_tiramisu.jpeg', is_vegetarian=True),
            # Salsa Fiesta
            MenuItem(restaurant_id=resto2.id, name='Carne Asada Tacos', description='Grilled steak, salsa, cilantro.', price=13.50, image_url='/images/menu_tacos.jpeg'),
            MenuItem(restaurant_id=resto2.id, name='Guacamole & Chips', description='Fresh avocado, lime, onion.', price=9.00, image_url='/images/menu_guacamole.jpeg', is_vegetarian=True, is_vegan=True, is_gluten_free=True),
            MenuItem(restaurant_id=resto2.id, name='Churros', description='Fried dough with cinnamon sugar.', price=7.00, image_url='/images/menu_churros.jpeg', is_vegetarian=True),
            # Tokyo Bites
            MenuItem(restaurant_id=resto3.id, name='Deluxe Sushi Platter', description='12 premium sushi and sashimi.', price=35.00, image_url='/images/menu_sushi.jpeg', is_gluten_free=True),
            MenuItem(restaurant_id=resto3.id, name='Tonkotsu Ramen', description='Pork broth, chashu pork, noodles.', price=18.00, image_url='/images/menu_ramen.jpeg'),
            MenuItem(restaurant_id=resto3.id, name='Edamame', description='Steamed and salted soybeans.', price=6.00, image_url='/images/menu_edamame.jpeg', is_vegetarian=True, is_vegan=True, is_gluten_free=True),
            # Curry Kingdom
            MenuItem(restaurant_id=resto4.id, name='Chicken Tikka Masala', description='Creamy tomato curry.', price=18.00, image_url='/images/menu_tikka_masala.jpeg'),
            MenuItem(restaurant_id=resto4.id, name='Saag Paneer', description='Spinach and cheese.', price=16.00, image_url='/images/menu_saag_paneer.jpeg', is_vegetarian=True),
            MenuItem(restaurant_id=resto4.id, name='Garlic Naan', description='Leavened bread with garlic.', price=4.00, image_url='/images/menu_naan.jpeg', is_vegetarian=True),
            # Burger Barn
            MenuItem(restaurant_id=resto5.id, name='Classic Cheeseburger', description='Beef patty, cheese, lettuce, tomato.', price=12.00, image_url='/images/menu_cheeseburger.jpeg'),
            MenuItem(restaurant_id=resto5.id, name='BBQ Bacon Burger', description='Beef, bacon, BBQ sauce, onion rings.', price=14.50, image_url='/images/menu_bacon_burger.jpeg'),
            MenuItem(restaurant_id=resto5.id, name='French Fries', description='Crispy golden fries.', price=5.00, image_url='/images/menu_fries.jpeg', is_vegetarian=True, is_vegan=True, is_gluten_free=True),
            # Green Leaf Cafe
            MenuItem(restaurant_id=resto6.id, name='Quinoa Salad', description='Quinoa, greens, veggies, lemon vinaigrette.', price=13.00, image_url='/images/menu_quinoa_salad.jpeg', is_vegetarian=True, is_vegan=True, is_gluten_free=True),
            MenuItem(restaurant_id=resto6.id, name='Avocado Toast', description='Sourdough, avocado, chili flakes.', price=10.00, image_url='/images/menu_avocado_toast.jpeg', is_vegetarian=True),
            MenuItem(restaurant_id=resto6.id, name='Grilled Salmon', description='Salmon with roasted vegetables.', price=22.00, image_url='/images/menu_salmon.jpeg', is_gluten_free=True)
        ])
        
        db.session.commit()
        
        print("Database has been reset and seeded with 6 restaurants, 3 items each, and correct local images.")

if __name__ == '__main__':
    seed_data()