package com.nexcart;
import java.io.*;
import javax.servlet.*;
import javax.servlet.http.*;
import java.sql.*;

public class CartServlet extends HttpServlet {

    protected void doPost(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        int userId =
                Integer.parseInt(
                        request.getParameter("userId"));

        int productId =
                Integer.parseInt(
                        request.getParameter("productId"));

        int quantity =
                Integer.parseInt(
                        request.getParameter("quantity"));

        try {

            Connection con =
                    DBConnection.getConnection();

            PreparedStatement ps =
                    con.prepareStatement(
                            "INSERT INTO cart(user_id,product_id,quantity) VALUES(?,?,?)");

            ps.setInt(1, userId);
            ps.setInt(2, productId);
            ps.setInt(3, quantity);

            ps.executeUpdate();

            response.getWriter()
                    .println("Product Added To Cart");

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}